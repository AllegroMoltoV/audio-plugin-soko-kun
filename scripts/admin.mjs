// 管理者による掲載停止と再開。管理画面は作らず、wrangler d1 execute で D1 を直接更新する。
// 使い方:
//   npm run admin -- suspend <owner/repo> "<理由>" [--remote]
//   npm run admin -- resume <owner/repo> [--remote]
//   npm run admin -- show <owner/repo> [--remote]
//   npm run admin -- set-category <owner/repo> <category> [--remote]
//   npm run admin -- hide-images <owner/repo> [--remote]
//   npm run admin -- show-images <owner/repo> [--remote]
//   npm run admin -- pending [--remote]
//   npm run admin -- approve-release <owner/repo> <tag> [--remote]
//   npm run admin -- approve-readme <owner/repo> [--remote]
//   npm run admin -- suspend-release <owner/repo> <tag> "<告知の文>" [--remote]
//   npm run admin -- retry-checks <owner/repo> <tag> [--include-failed] [--remote]
//   npm run admin -- retry-declaration <owner/repo> <tag> [--remote]
//   npm run admin -- retry-scans <owner/repo> <tag> [--remote]
//   npm run admin -- retry-all-scans [--remote]
// --remote を付けないときはローカルの D1 を更新する。<owner/repo> は現在の名前と登録したときの名前のどちらでもよい。
// 手順と表示の意味は docs/operations/suspend.md と docs/operations/incident-response.md に記載している。
import { spawnSync } from 'node:child_process';

const ID = /^[a-z0-9-]{1,39}\/[a-z0-9._-]{1,100}$/;
const REASON = /^[^\p{Cc}]{1,200}$/u;
const TAG = /^[A-Za-z0-9._-]{1,100}$/;
const NOTE = /^[^\p{Cc}]{1,500}$/u;
const CATEGORIES = ['instrument', 'effect', 'analyzer', 'midi', 'utility'];
// 試行の上限。src/domain/status.ts の MAX_CHECK_ATTEMPTS (証明の検証・中身の検査・macOS の判定) と MAX_REVIEW_ATTEMPTS に合わせる。
const MAX_CHECK_ATTEMPTS = 3;
const MAX_REVIEW_ATTEMPTS = 2;
// MalwareBazaar の照会の試行の上限。src/domain/status.ts の MAX_SCAN_ATTEMPTS に合わせる。
const MAX_SCAN_ATTEMPTS = 5;

function fail(message) {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
const remote = args.includes('--remote');
const includeFailed = args.includes('--include-failed');
const [command, rawId, reason, extra] = args.filter((a) => a !== '--remote' && a !== '--include-failed');
const USAGE =
  'usage: admin <suspend|resume|show|set-category|hide-images|show-images> <owner/repo> [reason|category] [--remote]\n' +
  '       admin pending [--remote]\n' +
  '       admin approve-release <owner/repo> <tag> [--remote]\n' +
  '       admin approve-readme <owner/repo> [--remote]\n' +
  '       admin suspend-release <owner/repo> <tag> "<note>" [--remote]\n' +
  '       admin retry-checks <owner/repo> <tag> [--include-failed] [--remote]\n' +
  '       admin retry-declaration <owner/repo> <tag> [--remote]\n' +
  '       admin retry-scans <owner/repo> <tag> [--remote]\n' +
  '       admin retry-all-scans [--remote]';
// プラグインを指定しないコマンド。
const WITHOUT_PLUGIN = ['pending', 'retry-all-scans'];
if (!command || (!WITHOUT_PLUGIN.includes(command) && !rawId)) fail(USAGE);

const id = (rawId ?? '').toLowerCase();
if (!WITHOUT_PLUGIN.includes(command) && !ID.test(id)) fail(`invalid plugin id: ${rawId}`);
// id と理由は検証済みの値だけを SQL に入れ、単引用符は二重にして文字列から抜け出せないようにする。
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const now = new Date().toISOString();
// 内部のプラグイン ID。名前を変えたプラグインも、現在の owner/repo で指定できるようにする。
const PID = `(SELECT id FROM plugins WHERE id = ${quote(id)} OR lower(owner || '/' || repo) = ${quote(id)} LIMIT 1)`;
const releaseOf = (tag) => `(SELECT github_release_id FROM releases WHERE plugin_id = ${PID} AND tag = ${quote(tag)})`;

let sql;
if (command === 'suspend') {
  if (!reason || !REASON.test(reason)) fail('a reason (1-200 characters, no control characters) is required');
  sql = `UPDATE plugins SET admin_suspended = 1, suspended_reason = ${quote(reason)}, updated_at = ${quote(now)} WHERE id = ${PID}; SELECT id, admin_suspended, suspended_reason FROM plugins WHERE id = ${PID};`;
} else if (command === 'resume') {
  // 再開は管理者の停止を解くだけで、掲載の可否は検査結果とマルウェアを検出した版の記録から改めて算出される。
  sql = `UPDATE plugins SET admin_suspended = 0, suspended_reason = NULL, updated_at = ${quote(now)} WHERE id = ${PID}; SELECT id, admin_suspended FROM plugins WHERE id = ${PID};`;
} else if (command === 'set-category') {
  // 自動の推定が誤っていたカテゴリを、管理者が直す。カテゴリは版ごとに持つため、全版に書く。
  // 表示には掲載中の版の値を使うので、どの版が掲載中でも直る。新しい版が推定した値は、その版の行にだけ書かれる。
  if (!CATEGORIES.includes(reason)) fail(`category must be one of: ${CATEGORIES.join(', ')}`);
  sql = `UPDATE release_checks SET category = ${quote(reason)} WHERE github_release_id IN (SELECT github_release_id FROM releases WHERE plugin_id = ${PID});
         SELECT r.tag, c.category FROM releases r JOIN release_checks c ON c.github_release_id = r.github_release_id
           WHERE r.plugin_id = ${PID} ORDER BY r.published_at DESC;`;
} else if (command === 'hide-images' || command === 'show-images') {
  // 不適切な画像の通報を受けたとき、掲載を続けたまま画像だけを止める。
  const hidden = command === 'hide-images' ? 1 : 0;
  sql = `UPDATE plugins SET images_hidden = ${hidden}, updated_at = ${quote(now)} WHERE id = ${PID}; SELECT id, images_hidden FROM plugins WHERE id = ${PID};`;
} else if (command === 'show') {
  // 表示名とカテゴリは版ごとの値で、表示には掲載中の版の値を使う。
  sql = `SELECT id, owner, repo, admin_suspended, suspended_reason, removed, images_hidden, last_synced_at
           FROM plugins WHERE id = ${PID};
         SELECT r.tag, c.config_state, json_extract(c.config_json, '$.name') AS display_name, c.category
           FROM releases r JOIN release_checks c ON c.github_release_id = r.github_release_id
           WHERE r.plugin_id = ${PID} ORDER BY r.published_at DESC;
         SELECT tag, asset_name, digest, started_at, ended_at FROM listing_periods WHERE plugin_id = ${PID}
           ORDER BY started_at DESC;
         SELECT tag, reason, note, suspended_at FROM release_suspensions WHERE plugin_id = ${PID} ORDER BY suspended_at DESC;`;
} else if (command === 'pending') {
  // 掲載の条件を満たしていない新しい版。管理者の確認を待つ理由と、証明の検証・中身の検査・macOS の判定を待っている件数を示す。
  // waiting_minutes は版の公開からの経過時間。定期処理が止まって検査が進まないことに気づけるよう示す。
  // 掲載中の版より前に公開された版は出さない。承認しても掲載されず、掲載されないまま後の版に置き換わった版 (superseded) が確認待ちに見えるため。
  // 照会の試行切れは、掲載中だった版が照会し直しで止まった場合も出すため、掲載の期間の有無と管理者の承認の有無で除かない。
  // approve-release では照会の試行切れは解けず、retry-scans か retry-all-scans で戻す。
  const scansExhausted = `(SELECT count(*) FROM assets a JOIN scans s ON s.digest = a.digest AND s.scanner = 'malwarebazaar'
            WHERE a.release_id = r.github_release_id AND s.result = 'error' AND s.attempts >= ${MAX_SCAN_ATTEMPTS})`;
  sql = `SELECT p.owner || '/' || p.repo AS plugin, r.tag, r.published_at,
           CAST((julianday('now') - julianday(r.published_at)) * 1440 AS INTEGER) AS waiting_minutes,
           c.diff_state, c.diff_hits, c.config_state,
           c.review_state, c.review_attempts, c.review_serious, c.notes_held, c.notes_hits,
           (SELECT json_group_array(json_object('id', json_extract(f.value, '$.id'),
              'explanation', json_extract(f.value, '$.explanation'), 'evidence', json_extract(f.value, '$.evidence')))
            FROM json_each(json_extract(c.review_json, '$.findings')) f WHERE json_extract(f.value, '$.serious') = 1)
             AS serious_findings,
           (SELECT count(*) FROM attestation_checks t JOIN assets a ON a.github_asset_id = t.github_asset_id
            WHERE a.release_id = r.github_release_id
              AND (t.result = 'pending' OR (t.result = 'error' AND t.attempts < ${MAX_CHECK_ATTEMPTS})))
             AS attestations_waiting,
           (SELECT count(*) FROM content_checks k JOIN assets a ON a.github_asset_id = k.github_asset_id
            WHERE a.release_id = r.github_release_id
              AND (k.result = 'pending' OR (k.result = 'error' AND k.attempts < ${MAX_CHECK_ATTEMPTS})))
             AS contents_waiting,
           (SELECT count(*) FROM macos_signing_checks m JOIN assets a ON a.github_asset_id = m.github_asset_id
            WHERE a.release_id = r.github_release_id
              AND (m.result = 'pending' OR (m.result = 'error' AND m.attempts < ${MAX_CHECK_ATTEMPTS})))
             AS macos_waiting,
           (SELECT count(*) FROM assets a
              LEFT JOIN attestation_checks t ON t.github_asset_id = a.github_asset_id
              LEFT JOIN content_checks k ON k.github_asset_id = a.github_asset_id
              LEFT JOIN macos_signing_checks m ON m.github_asset_id = a.github_asset_id
            WHERE a.release_id = r.github_release_id
              AND ((t.result = 'error' AND t.attempts >= ${MAX_CHECK_ATTEMPTS})
                OR (k.result = 'error' AND k.attempts >= ${MAX_CHECK_ATTEMPTS})
                OR (m.result = 'error' AND m.attempts >= ${MAX_CHECK_ATTEMPTS}))) AS checks_exhausted,
           (SELECT count(*) FROM attestation_checks t JOIN assets a ON a.github_asset_id = t.github_asset_id
            WHERE a.release_id = r.github_release_id AND t.result = 'failed') AS attestations_failed,
           ${scansExhausted} AS scans_exhausted
         FROM release_checks c JOIN releases r ON r.github_release_id = c.github_release_id JOIN plugins p ON p.id = r.plugin_id
         WHERE p.removed = 0
           AND ((c.admin_approved_at IS NULL
                 AND (c.notes_held = 1
                   OR NOT EXISTS (SELECT 1 FROM listing_periods l WHERE l.github_release_id = r.github_release_id)))
             OR ${scansExhausted} > 0)
           AND NOT EXISTS (SELECT 1 FROM release_suspensions s WHERE s.github_release_id = r.github_release_id)
           AND NOT EXISTS (SELECT 1 FROM listing_periods l JOIN releases lr ON lr.github_release_id = l.github_release_id
             WHERE lr.plugin_id = r.plugin_id AND l.ended_at IS NULL AND lr.published_at > r.published_at)
         ORDER BY r.published_at;
         SELECT p.owner || '/' || p.repo AS plugin, p.readme_hits FROM plugins p WHERE p.readme_held = 1 AND p.removed = 0;`;
} else if (command === 'approve-release') {
  // 乗っ取りの兆候とレビューの指摘による確認待ちだけを解く。証明・不変・配布の形の条件は解けない。
  if (!reason || !TAG.test(reason)) fail('a release tag is required');
  // 所有者の変更による確認待ちも、この承認で解く (派生元の ADR 0015)。
  sql = `UPDATE release_checks SET admin_approved_at = ${quote(now)} WHERE github_release_id = ${releaseOf(reason)};
         UPDATE plugins SET owner_changed_at = NULL WHERE id = ${PID} AND ${releaseOf(reason)} IS NOT NULL;
         SELECT r.tag, c.admin_approved_at FROM release_checks c JOIN releases r ON r.github_release_id = c.github_release_id
           WHERE c.github_release_id = ${releaseOf(reason)};`;
} else if (command === 'approve-readme') {
  // 既定のブランチの README の照合による確認待ち (plugins.readme_held) を解く。最後に照合した README が次の基準になる。
  // pending の readme_hits で当たった行を確かめてから使う。
  sql = `UPDATE plugins SET readme_held = 0, updated_at = ${quote(now)} WHERE id = ${PID};
         SELECT id, readme_held, readme_hits FROM plugins WHERE id = ${PID};`;
} else if (command === 'suspend-release') {
  // 版を止め、告知の文とともに記録する。同じ版にもう一度実行すると、告知の文を書き換える。告知の文は公開される。
  if (!reason || !TAG.test(reason)) fail('a release tag is required');
  if (!extra || !NOTE.test(extra)) fail('a note (1-500 characters, no control characters) is required');
  sql = `INSERT INTO release_suspensions (plugin_id, github_release_id, tag, reason, note, suspended_at)
           SELECT ${PID}, ${releaseOf(reason)}, ${quote(reason)}, 'admin', ${quote(extra)}, ${quote(now)}
           WHERE ${releaseOf(reason)} IS NOT NULL
           ON CONFLICT (github_release_id) DO UPDATE SET note = excluded.note;
         SELECT tag, reason, note, suspended_at FROM release_suspensions WHERE github_release_id = ${releaseOf(reason)};`;
} else if (command === 'retry-checks') {
  // 試行を使い切った検査を、待ちの状態に戻す。原因 (配布物の取得の失敗、Workers AI の障害など) を確かめてから使う。
  // 証明の検証・中身の検査・macOS の判定は、次の verify.yaml と macos-verify.yaml の起動で検査し直す。
  // 2 回失敗したレビューは、次の定期処理の新しい版の検査でやり直す。
  // 通信の検出の試行切れは戻さない。掲載を止めず、レビューは検出の結果なしで進むため。
  // --include-failed を付けると、証明の検証が no_attestation か verification_failed の failed になった配布物も戻す。
  // 一時的な障害を本物の失敗と取り違えたときに戻せるようにするため。検証し直すだけなので、正しい証明の無い配布物は同じ結果に戻る。
  // ハッシュ・リポジトリ ID・ワークフローの不一致 (digest_mismatch など) は配布物とリポジトリの事実なので戻さない。
  if (!reason || !TAG.test(reason)) fail('a release tag is required');
  const assetsOf = `(SELECT github_asset_id FROM assets WHERE release_id = ${releaseOf(reason)})`;
  const exhausted = `result = 'error' AND attempts >= ${MAX_CHECK_ATTEMPTS} AND github_asset_id IN ${assetsOf}`;
  const failedAttestations = includeFailed
    ? ` OR (result = 'failed' AND reason IN ('no_attestation', 'verification_failed') AND github_asset_id IN ${assetsOf})`
    : '';
  sql = `UPDATE attestation_checks SET result = 'pending', attempts = 0 WHERE (${exhausted})${failedAttestations};
         UPDATE content_checks SET result = 'pending', attempts = 0 WHERE ${exhausted};
         UPDATE macos_signing_checks SET result = 'pending', attempts = 0 WHERE ${exhausted};
         UPDATE release_checks SET review_state = 'pending', review_attempts = 0, review_wait_until = NULL
           WHERE github_release_id = ${releaseOf(reason)} AND review_state = 'failed'
             AND review_attempts >= ${MAX_REVIEW_ATTEMPTS};
         SELECT a.name, t.result AS attestation, t.attempts AS attestation_attempts,
             k.result AS content, k.attempts AS content_attempts, m.result AS macos, m.attempts AS macos_attempts
           FROM assets a
           LEFT JOIN attestation_checks t ON t.github_asset_id = a.github_asset_id
           LEFT JOIN content_checks k ON k.github_asset_id = a.github_asset_id
           LEFT JOIN macos_signing_checks m ON m.github_asset_id = a.github_asset_id
           WHERE a.release_id = ${releaseOf(reason)};
         SELECT review_state, review_attempts FROM release_checks WHERE github_release_id = ${releaseOf(reason)};`;
} else if (command === 'retry-scans') {
  // 試行を使い切った MalwareBazaar の照会 (scan_retries_exhausted) を、その版の配布物について待ちの状態に戻す。
  // 照会の失敗の原因 (鍵の失効、MalwareBazaar の障害など) を確かめてから使う。次の定期処理で照会し直す。
  if (!reason || !TAG.test(reason)) fail('a release tag is required');
  const assetsOf = `(SELECT digest FROM assets WHERE release_id = ${releaseOf(reason)})`;
  sql = `UPDATE scans SET result = 'pending', attempts = 0
           WHERE scanner = 'malwarebazaar' AND result = 'error' AND attempts >= ${MAX_SCAN_ATTEMPTS} AND digest IN ${assetsOf};
         SELECT a.name, s.result, s.attempts, s.detail FROM assets a
           LEFT JOIN scans s ON s.digest = a.digest AND s.scanner = 'malwarebazaar'
           WHERE a.release_id = ${releaseOf(reason)};`;
} else if (command === 'retry-all-scans') {
  // すべての版の、試行を使い切った MalwareBazaar の照会を待ちの状態に戻す。MalwareBazaar の障害が続いて、
  // 掲載中の版が一斉に上限に達したときに使う。障害が解けたことを確かめてから使う。
  sql = `UPDATE scans SET result = 'pending', attempts = 0
           WHERE scanner = 'malwarebazaar' AND result = 'error' AND attempts >= ${MAX_SCAN_ATTEMPTS};
         SELECT result, count(*) AS scans FROM scans WHERE scanner = 'malwarebazaar' GROUP BY result;`;
} else if (command === 'retry-declaration') {
  // 宣言ファイルの判定をやり直す。本サービスの判定の不具合を直した後に、誤って invalid や mismatch にした版を戻すために使う。
  // 次の定期処理の新しい版の検査で、タグの時点の宣言ファイルを取得し直し、中身の検査の結果と照合し直す。
  if (!reason || !TAG.test(reason)) fail('a release tag is required');
  sql = `UPDATE release_checks SET config_state = 'pending', config_fetched_at = NULL, config_json = NULL
           WHERE github_release_id = ${releaseOf(reason)};
         SELECT config_state, config_fetched_at FROM release_checks WHERE github_release_id = ${releaseOf(reason)};`;
} else {
  fail(`unknown command: ${command}`);
}

// シェルを介さずに wrangler を起動する。SQL の引用符がシェルに解釈されないようにするため。
const wrangler = new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url);
const result = spawnSync(
  process.execPath,
  [
    wrangler.pathname.replace(/^\/([A-Za-z]:)/, '$1'),
    'd1',
    'execute',
    'DB',
    remote ? '--remote' : '--local',
    '--command',
    sql,
    ...(remote ? ['--env', 'production'] : []),
  ],
  { stdio: 'inherit' },
);
process.exit(result.status ?? 1);
