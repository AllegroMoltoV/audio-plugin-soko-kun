// 検索と詳細表示のためのデータ読み出し。掲載状態はここで算出し、掲載中のものだけを一覧に出す。
import type { Env } from '../env';
import { imageSource } from '../images';
import { detectLang, type TranslationLang } from '../translate';
import { isDeclared, NO_PRICING, type Pricing, storedNameAndAssets, storedPricing } from './declaration';
import {
  ARCH_VALUES,
  type Arch,
  type AssetKind,
  type Category,
  FORMAT_VALUES,
  type Format,
  guidedPlatforms,
  OS_VALUES,
  type Os,
  parseBundles,
} from './metadata';
import {
  type AssetForStatus,
  type AttestationResult,
  BLOCKER_WAITS_FOR,
  type BlockerCode,
  type ConfigState,
  type ContentResult,
  computeStatus,
  type DiffState,
  guidedAssets,
  type LicenseState,
  type MacosResult,
  type PluginStatus,
  type ReleaseChecks,
  type ReleaseForStatus,
  type ReviewState,
  releaseBlockers,
  type ScanLookup,
  type Scanner,
  type ScanResult,
} from './status';

export interface ScanView {
  result: ScanResult;
  detail: string | null;
  scannedAt: string | null;
}

export interface AssetView {
  name: string;
  size: number;
  digest: string;
  downloadUrl: string;
  // 中身の検査で検出した OS・規格・アーキテクチャ。配布物の名前からは推定しない。
  os: Os[];
  formats: Format[];
  arches: Arch[];
  scans: Record<Scanner, ScanView | null>;
}

export interface ReleaseView {
  githubReleaseId: number;
  tag: string;
  name: string | null;
  commitSha: string;
  publishedAt: string;
  htmlUrl: string;
  // 案内する配布物だけを持つ。
  assets: AssetView[];
}

export interface ImageView {
  sha: string;
  width: number;
  height: number;
  type: string;
  // 説明の画像の表示用の WebP。元の画像と同じ SHA から作ったものだけを持つ。
  preview?: { width: number; height: number };
}

export interface SuspendedReleaseView {
  tag: string;
  reason: 'admin' | 'malicious';
  // 管理者が書いた告知の文。公開してよい内容だけを書く運用。
  note: string | null;
  suspendedAt: string;
  assets: Array<{ name: string; digest: string }>;
  listedFrom: string | null;
  listedUntil: string | null;
}

export interface PluginView {
  // URL と MCP で示す ID。現在の owner/repo を小文字にしたもので、名前を変えると変わる。
  id: string;
  // 内部のプラグイン ID。登録したときの owner/repo で、名前の変更では変えない。
  internalId: string;
  // 所有者が変わり、管理者がまだ版を承認していない。作者向けの理由の算出にだけ使う (派生元の ADR 0015)。
  ownerChanged: boolean;
  // 既定のブランチの README の照合で、管理者の確認を待っている (作者の報告にだけ使う)。
  readmeHeld: boolean;
  // 表示名。.audio-soko-kun/config.json の name、無ければリポジトリ名。外部データ。
  name: string;
  owner: string;
  repo: string;
  summary: string | null;
  // 概要の原文の言語と、言語ごとの機械翻訳。翻訳も外部データとして扱う。
  summaryLang: TranslationLang | null;
  translations: Partial<Record<TranslationLang, string>>;
  license: string;
  // 掲載対象バージョンの宣言ファイルにある作者の申告。掲載していなければ申告なし。本サービスは確かめない。
  pricing: Pricing;
  category: Category;
  // 掲載対象バージョンの案内する配布物の中身の検査の結果を合わせたもの。
  os: Os[];
  formats: Format[];
  arches: Arch[];
  // 掲載対象バージョンに、macOS 向けのバンドルを含むが案内しないアーカイブがある。理由は作者にだけ返す。
  macosNotGuided: boolean;
  status: PluginStatus;
  reason?: string;
  suspendedReason: string | null;
  githubUrl: string;
  releasesUrl: string;
  listedRelease: ReleaseView | null;
  pendingReleases: Array<{ tag: string; publishedAt: string }>;
  // 管理者が画像を非表示にしたプラグインでは空にする。
  images: { logo?: ImageView; image?: ImageView };
  // GitHub でのダウンロード数の最新の記録。週間の数は 7 日以上前の記録が無ければ null。
  downloads: { total: number; day: string; weekly: number | null; position?: number } | null;
  // 止めた版。掲載中でも、止めた版があれば警告に使う。
  suspendedReleases: SuspendedReleaseView[];
  createdAt: string;
  updatedAt: string;
}

interface PluginRow {
  id: string;
  owner: string;
  repo: string;
  summary: string | null;
  license_spdx: string;
  admin_suspended: number;
  suspended_reason: string | null;
  removed: number;
  images_hidden: number;
  images_tag: string | null;
  owner_changed_at: string | null;
  readme_held: number;
  created_at: string;
  updated_at: string;
}
interface ReleaseRow {
  github_release_id: number;
  plugin_id: string;
  tag: string;
  name: string | null;
  commit_sha: string;
  published_at: string;
  html_url: string;
}
interface AssetRow {
  github_asset_id: number;
  release_id: number;
  name: string;
  size: number;
  digest: string;
  download_url: string;
  kind: AssetKind;
}
interface CheckRow {
  github_release_id: number;
  immutable: number;
  license_state: LicenseState;
  license_spdx: string | null;
  diff_state: DiffState;
  config_state: ConfigState;
  review_state: ReviewState;
  review_attempts: number;
  review_serious: number;
  admin_approved_at: string | null;
  notes_held: number;
  config_json: string | null;
  category: Category | null;
}
interface ScanRow {
  digest: string;
  scanner: Scanner;
  result: ScanResult;
  attempts: number;
  detail: string | null;
  scanned_at: string | null;
}

// 記録は日付の昇順。週間の数は、最新の記録と、その 7 日以上前の記録のうち最も新しいものとの差。
function downloadsOf(list: Array<{ day: string; total: number }>): PluginView['downloads'] {
  const latest = list.at(-1);
  if (!latest) return null;
  const weekAgo = new Date(Date.parse(`${latest.day}T00:00:00Z`) - 7 * 86_400_000).toISOString().slice(0, 10);
  const base = list.filter((entry) => entry.day <= weekAgo).at(-1);
  return { total: latest.total, day: latest.day, weekly: base ? Math.max(0, latest.total - base.total) : null };
}

// 管理者の確認を待っている理由 1 つ。キーは通知の重複を防ぐために使う。
export interface AdminWait {
  key: string;
  plugin: string;
  code: BlockerCode;
  // 版の単位の理由ではタグと GitHub のリリースの URL、プラグインの単位の理由ではリポジトリの URL。
  tag?: string;
  url: string;
}

// プラグインの全版に付く理由。版の数だけ通知しないよう、プラグインの単位で 1 件にする。
const PLUGIN_LEVEL_WAITS: ReadonlySet<BlockerCode> = new Set(['readme_held', 'owner_changed']);

// waits を渡すと、掲載の位置と関係なく全リリースについて、管理者の確認を待つ理由を集める (通知用)。
// 管理者が自分で止めた版、削除と管理停止のプラグインは集めない。
async function loadViews(env: Env, pluginId?: string, waits?: Map<string, AdminWait>): Promise<PluginView[]> {
  const where = pluginId ? 'WHERE p.id = ?' : '';
  const bind = (statement: D1PreparedStatement) => (pluginId ? statement.bind(pluginId) : statement);
  // SELECT を 1 回の batch にまとめ、D1 のクエリ 1 件として扱う。
  const [
    plugins,
    releases,
    assets,
    scans,
    translations,
    images,
    snapshots,
    checks,
    attestations,
    contents,
    macos,
    suspensions,
    periods,
  ] = await env.DB.batch([
    bind(env.DB.prepare(`SELECT * FROM plugins p ${where}`)),
    bind(env.DB.prepare(`SELECT r.* FROM releases r JOIN plugins p ON p.id = r.plugin_id ${where}`)),
    bind(
      env.DB.prepare(
        `SELECT a.* FROM assets a JOIN releases r ON r.github_release_id = a.release_id JOIN plugins p ON p.id = r.plugin_id ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT DISTINCT s.* FROM scans s JOIN assets a ON a.digest = s.digest JOIN releases r ON r.github_release_id = a.release_id
         JOIN plugins p ON p.id = r.plugin_id ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT t.plugin_id, t.lang, t.text FROM plugin_translations t JOIN plugins p ON p.id = t.plugin_id ${where}`,
      ),
    ),
    // 画像の本体は配信のときだけ読む。
    bind(
      env.DB.prepare(
        `SELECT i.plugin_id, i.kind, i.blob_sha, i.width, i.height, i.content_type,
           v.width AS preview_width, v.height AS preview_height
         FROM plugin_images i JOIN plugins p ON p.id = i.plugin_id
         LEFT JOIN plugin_image_previews v ON v.plugin_id = i.plugin_id AND i.kind = 'image' AND v.source_sha = i.blob_sha
         ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT d.plugin_id, d.day, d.total, d.weekly, d.position FROM (
          SELECT plugin_id,day,total,NULL AS weekly,NULL AS position FROM download_snapshots
          WHERE (SELECT mode FROM stats_publication)!='live'
          UNION ALL
          SELECT q.id,json_extract(e.value,'$.day'),json_extract(e.value,'$.total'),json_extract(e.value,'$.weekly'),e.key
          FROM stats_publication s,json_each(s.entries) e JOIN plugins q ON q.github_repo_id=json_extract(e.value,'$.id')
          WHERE s.mode='live' AND json_extract(e.value,'$.total') IS NOT NULL
        ) d JOIN plugins p ON p.id = d.plugin_id ${where} ORDER BY d.day`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT c.* FROM release_checks c JOIN releases r ON r.github_release_id = c.github_release_id
         JOIN plugins p ON p.id = r.plugin_id ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT t.github_asset_id, t.result, t.attempts FROM attestation_checks t
         JOIN assets a ON a.github_asset_id = t.github_asset_id
         JOIN releases r ON r.github_release_id = a.release_id JOIN plugins p ON p.id = r.plugin_id ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT t.github_asset_id, t.result, t.attempts, t.os, t.bundles FROM content_checks t
         JOIN assets a ON a.github_asset_id = t.github_asset_id
         JOIN releases r ON r.github_release_id = a.release_id JOIN plugins p ON p.id = r.plugin_id ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT t.github_asset_id, t.result, t.attempts, t.team_id, t.reason FROM macos_signing_checks t
         JOIN assets a ON a.github_asset_id = t.github_asset_id
         JOIN releases r ON r.github_release_id = a.release_id JOIN plugins p ON p.id = r.plugin_id ${where}`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT s.plugin_id, s.github_release_id, s.tag, s.reason, s.note, s.suspended_at
           FROM release_suspensions s JOIN plugins p ON p.id = s.plugin_id ${where} ORDER BY s.suspended_at DESC`,
      ),
    ),
    // 止めた版の掲載の期間と、掲載を終えた版の表示元の判定に使う掲載の期間。
    bind(
      env.DB.prepare(
        `SELECT l.github_release_id, l.digest, l.asset_name, l.started_at, l.ended_at FROM listing_periods l
           JOIN plugins p ON p.id = l.plugin_id ${where}`,
      ),
    ),
  ]);
  const published = new Map<string, PluginView['downloads']>();
  const snapshotsByPlugin = new Map<string, Array<{ day: string; total: number }>>();
  for (const row of (snapshots?.results ?? []) as Array<{
    plugin_id: string;
    day: string;
    total: number;
    weekly: number | null;
    position: number | null;
  }>) {
    if (row.position !== null) {
      published.set(row.plugin_id, { day: row.day, total: row.total, weekly: row.weekly, position: row.position });
      continue;
    }
    const list = snapshotsByPlugin.get(row.plugin_id) ?? [];
    list.push({ day: row.day, total: row.total });
    snapshotsByPlugin.set(row.plugin_id, list);
  }
  const imagesByPlugin = new Map<string, { logo?: ImageView; image?: ImageView }>();
  for (const row of (images?.results ?? []) as Array<{
    plugin_id: string;
    kind: 'logo' | 'image';
    blob_sha: string;
    width: number;
    height: number;
    content_type: string;
    preview_width: number | null;
    preview_height: number | null;
  }>) {
    const entry = imagesByPlugin.get(row.plugin_id) ?? {};
    entry[row.kind] = {
      sha: row.blob_sha,
      width: row.width,
      height: row.height,
      type: row.content_type,
      ...(row.preview_width && row.preview_height
        ? { preview: { width: row.preview_width, height: row.preview_height } }
        : {}),
    };
    imagesByPlugin.set(row.plugin_id, entry);
  }
  const translationsByPlugin = new Map<string, Partial<Record<TranslationLang, string>>>();
  for (const row of (translations?.results ?? []) as Array<{
    plugin_id: string;
    lang: TranslationLang;
    text: string;
  }>) {
    const entry = translationsByPlugin.get(row.plugin_id) ?? {};
    entry[row.lang] = row.text;
    translationsByPlugin.set(row.plugin_id, entry);
  }
  const scanMap = new Map<string, ScanRow>();
  for (const row of (scans?.results ?? []) as ScanRow[]) scanMap.set(`${row.digest}:${row.scanner}`, row);
  const assetsByRelease = new Map<number, AssetRow[]>();
  for (const row of (assets?.results ?? []) as AssetRow[]) {
    const list = assetsByRelease.get(row.release_id) ?? [];
    list.push(row);
    assetsByRelease.set(row.release_id, list);
  }
  const releasesByPlugin = new Map<string, ReleaseRow[]>();
  for (const row of (releases?.results ?? []) as ReleaseRow[]) {
    const list = releasesByPlugin.get(row.plugin_id) ?? [];
    list.push(row);
    releasesByPlugin.set(row.plugin_id, list);
  }

  const checksByRelease = new Map<number, ReleaseChecks>();
  const licenseByRelease = new Map<number, string | null>();
  const configByRelease = new Map<number, string | null>();
  const checkRowsByRelease = new Map<number, CheckRow>();
  for (const row of (checks?.results ?? []) as CheckRow[]) {
    licenseByRelease.set(row.github_release_id, row.license_spdx);
    configByRelease.set(row.github_release_id, row.config_json);
    checkRowsByRelease.set(row.github_release_id, row);
    checksByRelease.set(row.github_release_id, {
      immutable: row.immutable === 1,
      licenseState: row.license_state,
      diffState: row.diff_state,
      configState: row.config_state,
      reviewState: row.review_state,
      reviewAttempts: row.review_attempts,
      reviewSerious: row.review_serious,
      adminApproved: row.admin_approved_at !== null,
      notesHeld: row.notes_held === 1,
    });
  }
  const attestationByAsset = new Map<number, AssetForStatus['attestation']>();
  for (const row of (attestations?.results ?? []) as Array<{
    github_asset_id: number;
    result: AttestationResult;
    attempts: number;
  }>) {
    attestationByAsset.set(row.github_asset_id, { result: row.result, attempts: row.attempts });
  }
  const contentByAsset = new Map<number, AssetForStatus['content']>();
  // 案内に使う規格とアーキテクチャ (macOS の LV2 を除く) と、中身の検査が検出した OS。
  const detectedByAsset = new Map<number, { formats: Format[]; arches: Arch[]; detectedOs: Os[] }>();
  for (const row of (contents?.results ?? []) as Array<{
    github_asset_id: number;
    result: ContentResult;
    attempts: number;
    os: string | null;
    bundles: string | null;
  }>) {
    const guided = guidedPlatforms(parseBundles(row.bundles));
    contentByAsset.set(row.github_asset_id, { result: row.result, attempts: row.attempts, os: guided.os });
    detectedByAsset.set(row.github_asset_id, {
      formats: guided.formats,
      arches: guided.arches,
      detectedOs: parseOs(row.os),
    });
  }
  const macosByAsset = new Map<number, AssetForStatus['macos']>();
  for (const row of (macos?.results ?? []) as Array<{
    github_asset_id: number;
    result: MacosResult;
    attempts: number;
    team_id: string | null;
    reason: string | null;
  }>) {
    macosByAsset.set(row.github_asset_id, {
      result: row.result,
      attempts: row.attempts,
      teamIds: parseTeamIds(row.team_id),
      reason: row.reason,
    });
  }
  const suspensionRows = (suspensions?.results ?? []) as Array<{
    plugin_id: string;
    github_release_id: number;
    tag: string;
    reason: 'admin' | 'malicious';
    note: string | null;
    suspended_at: string;
  }>;
  const suspendedReleases = new Set(suspensionRows.map((row) => row.github_release_id));
  const maliciousPlugins = new Set(
    suspensionRows.filter((row) => row.reason === 'malicious').map((row) => row.plugin_id),
  );
  const periodsByRelease = new Map<
    number,
    Array<{ digest: string; asset_name: string; started_at: string; ended_at: string | null }>
  >();
  for (const row of (periods?.results ?? []) as Array<{
    github_release_id: number;
    digest: string;
    asset_name: string;
    started_at: string;
    ended_at: string | null;
  }>) {
    const list = periodsByRelease.get(row.github_release_id) ?? [];
    list.push(row);
    periodsByRelease.set(row.github_release_id, list);
  }
  const suspendedByPlugin = new Map<string, SuspendedReleaseView[]>();
  for (const row of suspensionRows) {
    const list = periodsByRelease.get(row.github_release_id) ?? [];
    const started = list.map((period) => period.started_at).sort();
    const ended = list
      .map((period) => period.ended_at)
      .filter((value): value is string => value !== null)
      .sort();
    const entry: SuspendedReleaseView = {
      tag: row.tag,
      reason: row.reason,
      note: row.note,
      suspendedAt: row.suspended_at,
      assets: list.map((period) => ({ name: period.asset_name, digest: period.digest })),
      listedFrom: started[0] ?? null,
      listedUntil: list.some((period) => period.ended_at === null) ? null : (ended.at(-1) ?? null),
    };
    suspendedByPlugin.set(row.plugin_id, [...(suspendedByPlugin.get(row.plugin_id) ?? []), entry]);
  }

  const toScan = (digest: string, scanner: Scanner): ScanView | null => {
    const row = scanMap.get(`${digest}:${scanner}`);
    return row ? { result: row.result, detail: row.detail, scannedAt: row.scanned_at } : null;
  };

  return ((plugins?.results ?? []) as PluginRow[]).map((plugin) => {
    const pluginReleases = releasesByPlugin.get(plugin.id) ?? [];
    // 作者が配布物を宣言していれば、その版の宣言の pattern に一致する配布物だけを案内する。
    // 宣言は版ごとに持つため、各版を、その版自身の宣言で判定する。
    const statusAssets = (release: ReleaseRow) => {
      const declaredAssets = storedNameAndAssets(configByRelease.get(release.github_release_id) ?? null).assets;
      return (assetsByRelease.get(release.github_release_id) ?? []).map((asset) => {
        const content = contentByAsset.get(asset.github_asset_id);
        return {
          row: asset,
          name: asset.name,
          digest: asset.digest,
          kind: asset.kind,
          attestation: attestationByAsset.get(asset.github_asset_id),
          content,
          macos: macosByAsset.get(asset.github_asset_id),
          ...(declaredAssets ? { declared: isDeclared(asset.name, declaredAssets) } : {}),
        };
      });
    };
    const forStatus: ReleaseForStatus[] = pluginReleases.map((release) => ({
      githubReleaseId: release.github_release_id,
      publishedAt: release.published_at,
      assets: statusAssets(release),
      checks: checksByRelease.get(release.github_release_id),
      suspended: suspendedReleases.has(release.github_release_id),
      ownerChanged: plugin.owner_changed_at !== null,
      readmeHeld: plugin.readme_held === 1,
    }));
    const lookup: ScanLookup = (digest, scanner) => {
      const scan = scanMap.get(`${digest}:${scanner}`);
      return scan && { result: scan.result, attempts: scan.attempts };
    };
    const status = computeStatus(
      {
        adminSuspended: plugin.admin_suspended === 1,
        removed: plugin.removed === 1,
        maliciousRecorded: maliciousPlugins.has(plugin.id),
      },
      forStatus,
      lookup,
    );
    if (waits && plugin.admin_suspended === 0 && plugin.removed === 0) {
      const slug = `${plugin.owner}/${plugin.repo}`.toLowerCase();
      for (const release of forStatus) {
        if (release.suspended) continue;
        const row = pluginReleases.find((entry) => entry.github_release_id === release.githubReleaseId);
        for (const code of releaseBlockers(release, lookup)) {
          if (BLOCKER_WAITS_FOR[code] !== 'admin') continue;
          if (PLUGIN_LEVEL_WAITS.has(code)) {
            const key = `p:${plugin.id}:${code}`;
            waits.set(key, { key, plugin: slug, code, url: `https://github.com/${plugin.owner}/${plugin.repo}` });
          } else {
            const key = `r:${release.githubReleaseId}:${code}`;
            waits.set(key, { key, plugin: slug, code, tag: row?.tag, url: row?.html_url ?? '' });
          }
        }
      }
    }
    const listed = pluginReleases.find((release) => release.github_release_id === status.listedReleaseId);
    // 表示名とカテゴリは、掲載中の版の値を使う。掲載中の版が無い間 (停止・終了・検査中) は、最後に掲載していた版の値、
    // 一度も掲載していなければ宣言の判定を終えた版のうちいちばん新しい版の値、それも無ければいちばん新しい版の値を使う。
    // 検査を通っていない新しい版の値 (乗っ取った側が書いた名前など) を、公開の表示に出さないため。
    const newestFirst = [...pluginReleases].sort((a, b) => b.published_at.localeCompare(a.published_at));
    const lastListed = pluginReleases
      .map((release) => ({
        release,
        startedAt: (periodsByRelease.get(release.github_release_id) ?? [])
          .map((period) => period.started_at)
          .sort()
          .at(-1),
      }))
      .filter((entry): entry is { release: ReleaseRow; startedAt: string } => entry.startedAt !== undefined)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0]?.release;
    const shownRelease =
      listed ??
      lastListed ??
      newestFirst.find((release) => {
        const state = checkRowsByRelease.get(release.github_release_id)?.config_state;
        return state === 'ok' || state === 'missing';
      }) ??
      newestFirst[0];
    const shownCheck = shownRelease ? checkRowsByRelease.get(shownRelease.github_release_id) : undefined;
    const listedStatusAssets = listed ? statusAssets(listed) : [];
    const guided = guidedAssets(listedStatusAssets);
    const listedAssets = guided.map((asset) => ({
      ...asset.row,
      os: asset.content?.os ?? [],
      formats: detectedByAsset.get(asset.row.github_asset_id)?.formats ?? [],
      arches: detectedByAsset.get(asset.row.github_asset_id)?.arches ?? [],
    }));
    // macOS 向けのバンドルを検出したのに、macOS 向けとして案内しないアーカイブ。macOS の LV2 だけを含むものも数える。
    const macosNotGuided = listedStatusAssets.some(
      (asset) =>
        detectedByAsset.get(asset.row.github_asset_id)?.detectedOs.includes('macos') === true &&
        !(guided.includes(asset) && asset.content?.os.includes('macos') === true),
    );
    const union = <T extends string>(values: T[][], order: readonly T[]) =>
      order.filter((value) => values.some((list) => list.includes(value)));
    const releaseById = new Map(pluginReleases.map((release) => [release.github_release_id, release]));
    return {
      id: `${plugin.owner}/${plugin.repo}`.toLowerCase(),
      internalId: plugin.id,
      ownerChanged: plugin.owner_changed_at !== null,
      readmeHeld: plugin.readme_held === 1,
      name: storedNameAndAssets(shownCheck?.config_json ?? null).name ?? plugin.repo,
      owner: plugin.owner,
      repo: plugin.repo,
      summary: plugin.summary,
      summaryLang: plugin.summary ? detectLang(plugin.summary) : null,
      translations: translationsByPlugin.get(plugin.id) ?? {},
      // 掲載対象バージョンのタグの時点のライセンス。掲載していなければ登録のときの値。
      license: (listed ? licenseByRelease.get(listed.github_release_id) : null) ?? plugin.license_spdx,
      // 申告は版ごとに持ち、掲載対象バージョンの値だけを表示する。掲載していない新しい版の申告は出さない。
      pricing: listed ? storedPricing(configByRelease.get(listed.github_release_id) ?? null).pricing : NO_PRICING,
      category: shownCheck?.category ?? 'utility',
      os: union(
        listedAssets.map((asset) => asset.os),
        OS_VALUES,
      ),
      formats: union(
        listedAssets.map((asset) => asset.formats),
        FORMAT_VALUES,
      ),
      arches: union(
        listedAssets.map((asset) => asset.arches),
        ARCH_VALUES,
      ),
      macosNotGuided,
      status: status.status,
      reason: status.reason,
      suspendedReason: plugin.suspended_reason,
      githubUrl: `https://github.com/${plugin.owner}/${plugin.repo}`,
      releasesUrl: `https://github.com/${plugin.owner}/${plugin.repo}/releases`,
      listedRelease: listed
        ? {
            githubReleaseId: listed.github_release_id,
            tag: listed.tag,
            name: listed.name,
            commitSha: listed.commit_sha,
            publishedAt: listed.published_at,
            htmlUrl: listed.html_url,
            assets: listedAssets.map((asset) => ({
              name: asset.name,
              size: asset.size,
              digest: asset.digest,
              downloadUrl: asset.download_url,
              os: asset.os,
              formats: asset.formats,
              arches: asset.arches,
              scans: {
                malwarebazaar: toScan(asset.digest, 'malwarebazaar'),
              },
            })),
          }
        : null,
      pendingReleases: status.pendingReleaseIds
        .map((id) => releaseById.get(id))
        .filter((release): release is ReleaseRow => release !== undefined)
        .map((release) => ({ tag: release.tag, publishedAt: release.published_at })),
      images:
        plugin.images_hidden || !listed || plugin.images_tag !== imageSource(listed.commit_sha)
          ? {}
          : (imagesByPlugin.get(plugin.id) ?? {}),
      downloads: published.get(plugin.id) ?? downloadsOf(snapshotsByPlugin.get(plugin.id) ?? []),
      suspendedReleases: suspendedByPlugin.get(plugin.id) ?? [],
      createdAt: plugin.created_at,
      updatedAt: plugin.updated_at,
    };
  });
}

// content_checks の os・formats・arches の JSON の配列。決めた値の一覧の外の値は捨てる。
function parseEnumArray<T extends string>(value: string | null, allowed: readonly T[]): T[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is T => (allowed as readonly unknown[]).includes(item))
      : [];
  } catch {
    return [];
  }
}

export function parseOs(value: string | null): Os[] {
  return parseEnumArray(value, OS_VALUES);
}

// macos_signing_checks の team_id。複数のバンドルで食い違うときは JSON の配列で記録している。
export function parseTeamIds(value: string | null): string[] {
  if (!value) return [];
  if (!value.startsWith('[')) return [value];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [value];
  } catch {
    return [value];
  }
}

const normalize = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export interface SearchQuery {
  keyword?: string;
  os?: Os;
  format?: Format;
  category?: Category;
  // 作者の申告で絞り込む。申告なし (null) のものは除かない。
  excludePaid?: boolean;
  excludeRestrictedAssets?: boolean;
  limit?: number;
  offset?: number;
}

export async function searchPlugins(env: Env, query: SearchQuery): Promise<{ total: number; items: PluginView[] }> {
  const tokens = (query.keyword ?? '')
    .split(/\s+/)
    .map(normalize)
    .filter((token) => token.length > 0);
  // 検査待ち、停止、掲載終了のプラグインは、検索結果に含めない。
  const listed = (await loadViews(env)).filter((view) => view.status === 'listed');
  const matched = listed
    .filter((view) => !query.os || view.os.includes(query.os))
    // 規格の絞り込みは中身の検査で検出した規格だけで行う。VST 3 には VST 3 のバンドルを検出したものだけを出す (ADR 0004)。
    .filter((view) => !query.format || view.formats.includes(query.format))
    .filter((view) => !query.category || view.category === query.category)
    .filter(
      (view) =>
        !query.excludePaid || !(view.pricing.paidFeatures === true || (view.pricing.paidServices?.length ?? 0) > 0),
    )
    .filter((view) => !query.excludeRestrictedAssets || view.pricing.restrictedAssets !== true)
    .filter((view) => {
      if (tokens.length === 0) return true;
      // 概要は原文に加えて機械翻訳も照合し、どの言語のキーワードでも見つかるようにする。
      const translated = Object.values(view.translations).join(' ');
      const haystack = normalize(
        `${view.owner} ${view.repo} ${view.name} ${view.summary ?? ''} ${translated} ${view.category}`,
      );
      return tokens.every((token) => haystack.includes(token));
    })
    // 掲載対象バージョンの公開日の新しい順。updated_at は同期のたびに進むため使わない。
    .sort((a, b) => (b.listedRelease?.publishedAt ?? '').localeCompare(a.listedRelease?.publishedAt ?? ''));
  const offset = query.offset ?? 0;
  const limit = query.limit ?? 20;
  return { total: matched.length, items: matched.slice(offset, offset + limit) };
}

// URL と MCP の ID (現在の owner/repo) か、名前を変える前の ID からプラグインを引く。
// 旧い ID の記録を現在の名前より優先する。旧い名前に別のリポジトリができても、旧い URL を元のプラグインに向けるため (派生元の ADR 0015)。
// 呼び出し側は、返ったプラグインの id と要求の ID を比べて、旧い ID からの転送を判定する。
export async function getPluginView(env: Env, slug: string): Promise<PluginView | null> {
  const lower = slug.toLowerCase();
  const row = await env.DB.prepare(
    `SELECT plugin_id AS id, 0 AS rank FROM plugin_aliases WHERE alias = ?
     UNION ALL SELECT id, 1 AS rank FROM plugins WHERE lower(owner || '/' || repo) = ?
     ORDER BY rank LIMIT 1`,
  )
    .bind(lower, lower)
    .first<{ id: string }>();
  if (!row) return null;
  const [view] = await loadViews(env, row.id);
  return view ?? null;
}

export async function getPluginViewByInternalId(env: Env, id: string): Promise<PluginView | null> {
  const [view] = await loadViews(env, id);
  return view ?? null;
}

export async function catalogStats(
  env: Env,
): Promise<{ listed: number; lastSyncedAt: string | null; latest: PluginView[]; weekly: PluginView[] }> {
  const views = (await loadViews(env)).filter((view) => view.status === 'listed');
  // 確認日時は、掲載中のプラグインを最後に同期した日時。
  const listedIds = new Set(views.map((view) => view.id));
  const { results: synced } = await env.DB.prepare('SELECT id, last_synced_at FROM plugins').all<{
    id: string;
    last_synced_at: string;
  }>();
  const lastSyncedAt =
    synced
      .filter((entry) => listedIds.has(entry.id))
      .map((entry) => entry.last_synced_at)
      .sort()
      .at(-1) ?? null;
  // 新着は、このプラットフォームに登録した日の新しい順に 5 件。
  const latest = [...views].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  // 週間ダウンロード数の上位 5 件。週間の数を求められないものと 0 のものは出さない。
  const weekly = views
    .filter((view) => (view.downloads?.weekly ?? 0) > 0)
    .sort((a, b) =>
      a.downloads?.position !== undefined && b.downloads?.position !== undefined
        ? a.downloads.position - b.downloads.position
        : (b.downloads?.weekly ?? 0) - (a.downloads?.weekly ?? 0) || a.repo.localeCompare(b.repo),
    )
    .slice(0, 5);
  return { listed: views.length, lastSyncedAt, latest, weekly };
}

// 掲載中で、画像を非表示にしていないプラグインの画像だけを返す。
export async function getPluginImage(
  env: Env,
  id: string,
  kind: 'logo' | 'image',
  version?: string,
): Promise<{ contentType: string; bytes: ArrayBuffer } | null> {
  const view = await getPluginView(env, id);
  const image = view?.images[kind];
  if (view?.status !== 'listed' || !image || (version !== undefined && version !== image.sha)) return null;
  const row = await env.DB.prepare(
    'SELECT content_type, bytes FROM plugin_images WHERE plugin_id = ? AND kind = ? AND blob_sha = ?',
  )
    .bind(view.internalId, kind, image.sha)
    .first<{ content_type: string; bytes: ArrayBuffer | number[] }>();
  if (!row) return null;
  const bytes = Array.isArray(row.bytes) ? new Uint8Array(row.bytes).buffer : row.bytes;
  return { contentType: row.content_type, bytes };
}

// 説明の画像の表示用の WebP。説明の画像と同じ条件で、元の画像と同じ SHA から作ったものだけを返す。
export async function getPluginPreview(
  env: Env,
  id: string,
  version?: string,
): Promise<{ contentType: string; bytes: ArrayBuffer } | null> {
  const view = await getPluginView(env, id);
  const image = view?.images.image;
  if (view?.status !== 'listed' || !image?.preview || (version !== undefined && version !== image.sha)) return null;
  const row = await env.DB.prepare('SELECT bytes FROM plugin_image_previews WHERE plugin_id = ? AND source_sha = ?')
    .bind(view.internalId, image.sha)
    .first<{ bytes: ArrayBuffer | number[] }>();
  if (!row) return null;
  const bytes = Array.isArray(row.bytes) ? new Uint8Array(row.bytes).buffer : row.bytes;
  return { contentType: 'image/webp', bytes };
}

// 管理者の確認を待っている理由の一覧 (定期処理の通知用)。D1 の読み込みは 1 回の batch。
export async function loadAdminWaits(env: Env): Promise<AdminWait[]> {
  const waits = new Map<string, AdminWait>();
  await loadViews(env, undefined, waits);
  return [...waits.values()];
}

// 定期処理が、すべてのプラグインの掲載状態から掲載の期間を記録するために使う。D1 のクエリは 1 件。
export function loadAllViews(env: Env): Promise<PluginView[]> {
  return loadViews(env);
}

// 告知ページの一覧。止めた版を、止めた日時の新しい順に並べる。
export async function listNotices(env: Env): Promise<Array<{ view: PluginView; release: SuspendedReleaseView }>> {
  return (await loadViews(env))
    .flatMap((view) => view.suspendedReleases.map((release) => ({ view, release })))
    .sort((a, b) => b.release.suspendedAt.localeCompare(a.release.suspendedAt));
}
