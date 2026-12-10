// 管理者の確認待ちの通知の境界。危険側は、確認待ちに気づけないこと (送信の失敗や一覧の取れない回で通知が失われる) と、
// タグやリポジトリの名前から @everyone などの通知が飛ぶこと。同じ確認待ちが繰り返し届くと、通知が読まれなくなる。
import { env } from 'cloudflare:test';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { Budget } from '../../src/budget';
import { type CronHealth, message, notifyAdmin, OPERATOR_GITHUB_ID } from '../../src/domain/admin-notify';
import { MAX_SCAN_ATTEMPTS } from '../../src/domain/status';
import { submitPlugin } from '../../src/domain/submit';
import { markListable } from '../fixtures/checks';
import { githubHandlers, OWNER, REPO, USER_TOKEN } from '../fixtures/github';
import { network } from '../setup';

const WEBHOOK = 'https://discord.com/api/webhooks/123/token-for-test';
const withWebhook = { ...env, DISCORD_WEBHOOK_URL: WEBHOOK };

// 確認待ちの通知の確かめでは、運営者以外の作者の登録の通知が混ざらないよう、運営者として登録する。
async function registerHeld(githubUserId = OPERATOR_GITHUB_ID): Promise<void> {
  network.use(...githubHandlers());
  const result = await submitPlugin(
    env,
    { githubUserId, githubToken: USER_TOKEN },
    `https://github.com/${OWNER}/${REPO}`,
  );
  if (!result.ok) throw new Error(result.code);
  network.resetHandlers();
  await markListable(env.DB);
  await env.DB.prepare("UPDATE release_checks SET diff_state = 'held'").run();
}

function discord(status = 200) {
  const requests: Array<{ url: string; body: { content: string; allowed_mentions: unknown } }> = [];
  network.use(
    http.post('https://discord.com/api/webhooks/123/token-for-test', async ({ request }) => {
      requests.push({ url: request.url, body: (await request.json()) as never });
      return status === 200 ? HttpResponse.json({ id: '1' }) : new HttpResponse(null, { status });
    }),
  );
  return requests;
}

const keys = async () =>
  (await env.DB.prepare('SELECT key FROM admin_notifications ORDER BY key').all<{ key: string }>()).results.map(
    (row) => row.key,
  );

describe('管理者の確認待ちの通知', () => {
  it('確認待ちを 1 回だけ送り、保存を確かめる wait と、メンションを止める指定を付ける', async () => {
    await registerHeld();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('sent');
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(requests).toHaveLength(1);
    expect(new URL(requests[0]?.url ?? '').searchParams.get('wait')).toBe('true');
    expect(requests[0]?.body.allowed_mentions).toEqual({ parse: [] });
    expect(requests[0]?.body.content).toContain('diff_held');
  });

  it('MalwareBazaar の照会が試行の上限に達した版は、scan_retries_exhausted として知らせる', async () => {
    await registerHeld();
    await env.DB.prepare("UPDATE release_checks SET diff_state = 'passed'").run();
    await env.DB.prepare("UPDATE scans SET result = 'error', attempts = ?").bind(MAX_SCAN_ATTEMPTS).run();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('sent');
    expect(requests[0]?.body.content).toContain('scan_retries_exhausted');
    // 上限の手前の error は、システムの処理を待つだけで通知しない。
    await env.DB.prepare('UPDATE scans SET attempts = ?')
      .bind(MAX_SCAN_ATTEMPTS - 1)
      .run();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(await keys()).toEqual([]);
  });

  it('送信に失敗したら記録せず、次の起動で送り直す', async () => {
    await registerHeld();
    discord(500);
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('failed_500');
    expect(await keys()).toEqual([]);
    network.resetHandlers();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('sent');
    expect(requests).toHaveLength(1);
  });

  it('確認待ちが解けたら記録を消し、同じ理由で確認待ちに戻ったら送り直す', async () => {
    await registerHeld();
    const requests = discord();
    await notifyAdmin(withWebhook, new Budget());
    await env.DB.prepare("UPDATE release_checks SET admin_approved_at = '2026-11-15T00:00:00Z'").run();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(await keys()).toEqual([]);
    await env.DB.prepare('UPDATE release_checks SET admin_approved_at = NULL').run();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('sent');
    expect(requests).toHaveLength(2);
  });

  it('予算が足りず一覧を求められない回は、記録を消さず送らない', async () => {
    await registerHeld();
    await env.DB.prepare("INSERT INTO admin_notifications VALUES ('r:1:diff_held', '2026-11-15T00:00:00Z')").run();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget(45, 2))).toBe('skipped_budget');
    expect(await keys()).toEqual(['r:1:diff_held']);
    expect(requests).toHaveLength(0);
  });

  it('README の照合による確認待ちは、版の数に関係なくプラグインの単位で 1 件にする', async () => {
    await registerHeld();
    await env.DB.prepare("UPDATE release_checks SET diff_state = 'passed'").run();
    await env.DB.prepare(
      "INSERT INTO releases (github_release_id, plugin_id, tag, commit_sha, published_at, html_url) SELECT 9901, plugin_id, 'v0.9.0', 'abc', '2026-01-01T00:00:00Z', 'https://example.invalid' FROM releases LIMIT 1",
    ).run();
    await env.DB.prepare('UPDATE plugins SET readme_held = 1').run();
    discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('sent');
    expect(await keys()).toEqual([expect.stringMatching(/^p:.+:readme_held$/)]);
  });

  it('管理者が止めた版と、URL の無い環境では送らない', async () => {
    await registerHeld();
    await env.DB.prepare(
      "INSERT INTO release_suspensions (plugin_id, github_release_id, tag, reason, suspended_at) SELECT plugin_id, github_release_id, tag, 'admin', '2026-11-15T00:00:00Z' FROM releases",
    ).run();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(await notifyAdmin(env, new Budget())).toBe('skipped_no_url');
    expect(requests).toHaveLength(0);
  });
});

// 派生元の ADR 0019 の原則に照らした改善の一部は、運営者以外の作者が来てから影響する。管理者が着手の時点に気づけないことが危険側。
describe('運営者以外の作者の登録の通知', () => {
  it('運営者以外の作者のプラグインを 1 回だけ知らせ、確認待ちが解けても記録を消さない', async () => {
    await registerHeld(4242);
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('sent');
    expect(requests).toHaveLength(1);
    expect(requests[0]?.body.content).toContain('運営者以外の作者がプラグインを 1 件登録しました');
    expect(requests[0]?.body.content).toContain(`<https://github.com/${OWNER}/${REPO}>`);
    expect(requests[0]?.body.content).toContain('diff_held');
    // 確認待ちが解けて確認待ちの記録が消えても、登録の記録は残り、送り直さない。
    await env.DB.prepare("UPDATE release_checks SET admin_approved_at = '2026-11-15T00:00:00Z'").run();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(await keys()).toEqual([expect.stringMatching(/^a:/)]);
    expect(requests).toHaveLength(1);
  });

  it('運営者のプラグインでは知らせない', async () => {
    await registerHeld();
    await env.DB.prepare("UPDATE release_checks SET diff_state = 'passed'").run();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(requests).toHaveLength(0);
  });
});

// 定期処理の異常。危険側は、異常がログに残るだけで気づけないことと、同じ異常が起動のたびに届くこと。
describe('定期処理の異常の通知', () => {
  const budgetIssue: CronHealth = [
    { key: 'h:budget', subject: '定期処理が予算切れで途中で止まりました', detail: 'budget_d1' },
  ];
  const backdate = (hours: number) =>
    env.DB.prepare("UPDATE admin_notifications SET notified_at = ? WHERE key = 'h:budget'")
      .bind(new Date(Date.now() - hours * 60 * 60 * 1000).toISOString())
      .run();

  it('異常を 24 時間に 1 回だけ送り、確認待ちの記録を消す規則では消さない', async () => {
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('sent');
    expect(requests[0]?.body.content).toContain('定期処理の異常を検知しました');
    expect(requests[0]?.body.content).toContain('定期処理が予算切れで途中で止まりました: budget_d1');
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('skipped_none');
    // 確認待ちも異常も無い起動では、記録を残す。
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    expect(await keys()).toEqual(['h:budget']);
    expect(requests).toHaveLength(1);
  });

  it('異常が続く間は、前の通知から 24 時間たつごとに送り直す', async () => {
    const requests = discord();
    await notifyAdmin(withWebhook, new Budget(), budgetIssue);
    await backdate(23);
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('skipped_none');
    await backdate(25);
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('sent');
    // 送り直したときは通知の日時を更新し、その後の 24 時間は送らない。
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('skipped_none');
    expect(requests).toHaveLength(2);
  });

  it('通知の直後に正常な起動を挟み、そのあと始まった異常が続いても、前の通知から 24 時間たてば送る', async () => {
    const requests = discord();
    await notifyAdmin(withWebhook, new Budget(), budgetIssue);
    await backdate(1);
    expect(await notifyAdmin(withWebhook, new Budget())).toBe('skipped_none');
    await backdate(5);
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('skipped_none');
    await backdate(48);
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('sent');
    expect(requests).toHaveLength(2);
  });

  it('送信に失敗したら記録せず、次の起動で送り直す', async () => {
    discord(500);
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('failed_500');
    expect(await keys()).toEqual([]);
    network.resetHandlers();
    const requests = discord();
    expect(await notifyAdmin(withWebhook, new Budget(), budgetIssue)).toBe('sent');
    expect(requests).toHaveLength(1);
  });
});

describe('通知の本文の長さ', () => {
  it('確認待ちがあふれ、運営者以外の作者の登録が重なっても、Discord の上限の 2,000 文字に収める', () => {
    const waits = Array.from({ length: 200 }, (_, i) => ({
      key: `r:${i}:diff_held`,
      plugin: `allegromoltov/plugin-with-a-long-name-${i}`,
      code: 'diff_held' as const,
      tag: `v${i}.0.0`,
      url: `https://github.com/allegromoltov/plugin-with-a-long-name-${i}/releases/tag/v${i}.0.0`,
    }));
    const authors = Array.from({ length: 50 }, (_, i) => ({
      key: `a:${i}`,
      plugin: `someone/plugin-${i}`,
      url: `https://github.com/someone/plugin-${i}`,
    }));
    const content = message(waits, authors);
    expect(content.length).toBeLessThanOrEqual(2000);
    expect(content).toContain('管理者の確認待ちが 200 件増えました');
    expect(content).toContain('運営者以外の作者がプラグインを 50 件登録しました');
    expect(content).toMatch(/ほか \d+ 件$/);
  });
});
