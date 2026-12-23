import { authorizationServer, handleAuthorize, handleCallback, protectedResource } from './auth';
import { handleMacosChecks } from './checks/macos-route';
import { handleChecks } from './checks/route';
import { runCron } from './domain/cron';
import type { Env } from './env';
import { legacyRedirect } from './legacy';
import { handleMcp } from './mcp/route';
import { isRateLimited, tooManyRequests } from './ratelimit';
import { handleWeb } from './web/app';

const OAUTH_PATHS = ['/authorize', '/callback', '/oauth/token', '/oauth/register'];
// wrangler.jsonc の assets.run_worker_first と同じ一覧 (test/legacy.test.ts で一致を確かめる)。
// 旧いドメインで転送できるよう、Worker を先に通す静的アセット。末尾が * のものは前方一致で、それ以外は完全一致。
export const WORKER_FIRST_ASSETS = ['/og.png', '/logo.png', '/images/*'];

export function isWorkerFirstAsset(path: string): boolean {
  return WORKER_FIRST_ASSETS.some((pattern) =>
    pattern.endsWith('*') ? path.startsWith(pattern.slice(0, -1)) : path === pattern,
  );
}

export { Statistics } from './statistics';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // 旧いドメインの転送は、レート制限の D1 への書き込みより前に返す。旧い URL のクロールで書き込みを増やさないため。
    const redirect = legacyRedirect(request, env);
    if (redirect) return redirect;

    const url = new URL(request.url);
    const path = url.pathname;

    if (isWorkerFirstAsset(path)) return env.ASSETS.fetch(request);

    if (OAUTH_PATHS.includes(path)) {
      // OAuth の経路は KV へ書き込むため、書き込みの費用と乱用を抑えるよう厳しく制限する。
      if (await isRateLimited(env, request, 'oauth')) return tooManyRequests();
      if (path === '/authorize') return handleAuthorize(request, env);
      if (path === '/callback') return handleCallback(request, env);
      return authorizationServer(env).fetch(request, env, ctx);
    }
    if (path.startsWith('/.well-known/oauth-authorization-server')) {
      return authorizationServer(env).fetch(request, env, ctx);
    }
    if (path.startsWith('/.well-known/oauth-protected-resource')) {
      return protectedResource(env, async () => new Response(null, { status: 404 })).fetch(request, env, ctx);
    }

    if (await isRateLimited(env, request, 'public')) return tooManyRequests();
    if (path === '/mcp' || path.startsWith('/mcp/')) return handleMcp(request, env, ctx);
    if (path.startsWith('/internal/checks/')) return handleChecks(request, env);
    if (path.startsWith('/internal/macos-checks/')) return handleMacosChecks(request, env);
    return handleWeb(request, env, ctx);
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const report = await runCron(env);
    console.log(JSON.stringify({ event: 'cron', ...report }));
    const cutoff = Math.floor(Date.now() / 60_000) - 60;
    ctx.waitUntil(
      Promise.all([
        env.DB.prepare('DELETE FROM rate_limit WHERE window_start < ?').bind(cutoff).run(),
        authorizationServer(env).purgeExpiredData(env),
      ]),
    );
  },
} satisfies ExportedHandler<Env>;
