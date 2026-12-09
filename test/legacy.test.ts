// 旧いドメインからの転送と、旧い URL の MCP に足す移行の案内 (jtl.97)。
import { createExecutionContext, env, SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import type { Env } from '../src/env';
import worker, { isWorkerFirstAsset, WORKER_FIRST_ASSETS } from '../src/index';
import { legacyRedirect } from '../src/legacy';
import wranglerConfig from '../wrangler.jsonc?raw';

const ORIGIN = 'http://localhost:8787';
const NEW_ORIGIN = 'https://audio-soko-kun.a11v.dev';
const OLD = 'https://audio-soko-kun.allegromoltov.jp';
const OLD_HOST = 'audio-soko-kun.allegromoltov.jp';

const withLegacy = (legacyHosts: string) =>
  ({ ...env, ORIGIN: NEW_ORIGIN, LEGACY_HOSTS: legacyHosts }) as unknown as Env;

describe('旧いドメインの転送', () => {
  it('旧いホストへの要求を、同じパスとクエリのまま ORIGIN へ 308 で転送する', () => {
    for (const method of ['GET', 'POST']) {
      const response = legacyRedirect(new Request(`${OLD}/plugins/a/b?lang=ja`, { method }), withLegacy(OLD_HOST));
      expect(response?.status).toBe(308);
      expect(response?.headers.get('Location')).toBe(`${NEW_ORIGIN}/plugins/a/b?lang=ja`);
    }
    expect(legacyRedirect(new Request(`${OLD}/og.png`), withLegacy(OLD_HOST))?.status).toBe(308);
  });

  it('/mcp と /mcp/ の下の転送にだけ、旧い URL から来た印を付ける', () => {
    const legacy = withLegacy(OLD_HOST);
    const location = (path: string) =>
      legacyRedirect(new Request(`${OLD}${path}`, { method: 'POST' }), legacy)?.headers.get('Location');
    expect(location('/mcp')).toBe(`${NEW_ORIGIN}/mcp?moved_from=legacy`);
    expect(location('/mcp/x')).toBe(`${NEW_ORIGIN}/mcp/x?moved_from=legacy`);
    expect(location('/mcpx')).toBe(`${NEW_ORIGIN}/mcpx`);
  });

  // 切り替えのときに LEGACY_HOSTS の書き方を誤ると、転送が働かないことに気づきにくい。
  it('LEGACY_HOSTS は、コンマ区切り・前後の空白・大文字・port を含めて照合する', () => {
    const legacy = withLegacy(' Example.test , AUDIO-SOKO-KUN.allegromoltov.jp ,localhost:8787');
    expect(legacyRedirect(new Request(`${OLD}/`), legacy)?.status).toBe(308);
    expect(legacyRedirect(new Request('https://example.test/'), legacy)?.status).toBe(308);
    expect(legacyRedirect(new Request('http://localhost:8787/'), legacy)?.status).toBe(308);
    expect(legacyRedirect(new Request('http://localhost:8788/'), legacy)).toBeNull();
  });

  it('LEGACY_HOSTS に ORIGIN 自身のホストが入っていても転送しない', () => {
    expect(legacyRedirect(new Request(`${NEW_ORIGIN}/`), withLegacy('audio-soko-kun.a11v.dev'))).toBeNull();
  });

  // 転送はレート制限・静的アセット・OAuth の経路より前に返す (src/index.ts)。
  it('Worker の入口で、静的アセットと OAuth の経路も含めて、ほかの処理より前に転送する', async () => {
    const legacy = withLegacy(OLD_HOST);
    for (const path of ['/og.png', '/logo.png', '/images/vst-compatible.png', '/authorize?client_id=x', '/', '/mcp']) {
      const response = await worker.fetch(new Request(`${OLD}${path}`), legacy, createExecutionContext());
      expect(response.status, path).toBe(308);
    }
    const before = await env.DB.prepare('SELECT COUNT(*) AS n FROM rate_limit').first<{ n: number }>();
    await worker.fetch(new Request(`${OLD}/`), legacy, createExecutionContext());
    const after = await env.DB.prepare('SELECT COUNT(*) AS n FROM rate_limit').first<{ n: number }>();
    expect(after?.n).toBe(before?.n);
  });

  it('検証の受け口は転送しない', () => {
    for (const path of ['/internal/checks/pending', '/internal/macos-checks/pending']) {
      expect(legacyRedirect(new Request(`${OLD}${path}`), withLegacy(OLD_HOST)), path).toBeNull();
    }
  });

  it('LEGACY_HOSTS が空のときと、旧いホスト以外への要求は転送しない', () => {
    expect(legacyRedirect(new Request(`${OLD}/`), withLegacy(''))).toBeNull();
    expect(legacyRedirect(new Request(`${NEW_ORIGIN}/`), withLegacy(OLD_HOST))).toBeNull();
  });

  // パスを URL として解釈させると、//evil.example のようなパスで ORIGIN の外へ転送できてしまう。
  it('// で始まるパスでも ORIGIN の外へ転送しない', () => {
    const response = legacyRedirect(new Request(`${OLD}//evil.example/x`), withLegacy(OLD_HOST));
    expect(new URL(response?.headers.get('Location') ?? '').host).toBe('audio-soko-kun.a11v.dev');
  });
});

describe('Worker を先に通す静的アセット', () => {
  it('これまでどおりのヘッダーで返す', async () => {
    for (const path of ['/og.png', '/logo.png', '/images/vst-compatible.png', '/images/vst-compatible-negative.png']) {
      const response = await SELF.fetch(`${ORIGIN}${path}`);
      expect(response.status, path).toBe(200);
      expect(response.headers.get('Content-Type'), path).toBe('image/png');
      // public/_headers の指定が、Worker から返す経路でも付く。
      expect(response.headers.get('Cache-Control'), path).toBe('public, max-age=86400');
      expect(response.headers.get('X-Content-Type-Options'), path).toBe('nosniff');
      await response.arrayBuffer();
    }
  });

  // wrangler.jsonc には // のコメントと https:// を含む文字列があるため、全体を JSON として読まず、配列の部分だけを取り出す。
  it('Worker 側の判定が、wrangler.jsonc の assets.run_worker_first と同じ範囲である', () => {
    const match = /"run_worker_first"\s*:\s*(\[[^\]]*\])/.exec(wranglerConfig);
    const configured = JSON.parse(match?.[1] ?? '[]') as string[];
    expect(configured.length).toBeGreaterThan(0);
    expect(WORKER_FIRST_ASSETS).toEqual(configured);
    for (const pattern of configured) {
      const sample = pattern.endsWith('*') ? `${pattern.slice(0, -1)}sample.png` : pattern;
      expect(isWorkerFirstAsset(sample), sample).toBe(true);
    }
    for (const path of ['/', '/logo.svg', '/og.png/x', '/image', '/images', '/plugins/a/b/image']) {
      expect(isWorkerFirstAsset(path), path).toBe(false);
    }
  });
});

function rpc(method: string, params: Record<string, unknown>, query = ''): Request {
  return new Request(`${ORIGIN}/mcp${query}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-06-18',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
}

async function result(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  const line = text.split('\n').find((l) => l.startsWith('data:')) ?? text;
  return (JSON.parse(line.replace(/^data:\s*/, '')) as { result: Record<string, unknown> }).result;
}

const initialize = (query = '') =>
  rpc(
    'initialize',
    { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } },
    query,
  );

describe('旧い URL の MCP に足す移行の案内', () => {
  // 作者のツールが一覧から消えた AI エージェントにも届くよう、instructions・公開のツールの説明・応答のすべてに載せる。
  it('旧い URL から来た要求には、instructions・ツールの説明・応答に案内を足す', async () => {
    const init = await result(await SELF.fetch(initialize('?moved_from=legacy')));
    expect(String(init.instructions)).toContain(`moved to ${ORIGIN}/mcp`);

    const list = await result(await SELF.fetch(rpc('tools/list', {}, '?moved_from=legacy')));
    const tools = list.tools as Array<{ name: string; description: string }>;
    for (const name of ['search_plugins', 'get_plugin']) {
      expect(tools.find((tool) => tool.name === name)?.description).toContain(`moved to ${ORIGIN}/mcp`);
    }

    const call = await result(
      await SELF.fetch(rpc('tools/call', { name: 'search_plugins', arguments: {} }, '?moved_from=legacy')),
    );
    const payload = JSON.parse((call.content as Array<{ text: string }>)[0]?.text ?? '{}') as { notice?: string };
    expect(payload.notice).toContain(`claude mcp add --transport http audio-plugin-soko-kun ${ORIGIN}/mcp`);
    // プラグインから入れたサーバーは claude mcp remove で消せないため、プラグインの更新の手順を添える。
    expect(payload.notice).toContain('claude plugin update audio-soko-kun-plugin-dev@audio-plugin-soko-kun');
  });

  it('印があっても、作者のツールの認証の振り分けは変わらない', async () => {
    const response = await SELF.fetch(
      rpc('tools/call', { name: 'list_my_plugins', arguments: {} }, '?moved_from=legacy'),
    );
    expect(response.status).toBe(401);
    expect(response.headers.get('WWW-Authenticate')).toContain('resource_metadata=');
    await response.text();
  });

  it('印の無い要求には案内を足さない', async () => {
    const init = await result(await SELF.fetch(initialize()));
    expect(String(init.instructions)).not.toContain('NOTICE');
    const list = await result(await SELF.fetch(rpc('tools/list', {})));
    for (const tool of list.tools as Array<{ description: string }>) {
      expect(tool.description).not.toContain('NOTICE');
    }
    const call = await result(await SELF.fetch(rpc('tools/call', { name: 'search_plugins', arguments: {} })));
    const payload = JSON.parse((call.content as Array<{ text: string }>)[0]?.text ?? '{}') as Record<string, unknown>;
    expect(payload).not.toHaveProperty('notice');
  });
});
