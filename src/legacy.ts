// 旧いドメイン (LEGACY_HOSTS) へ来た要求を、同じパスとクエリのまま ORIGIN へ 308 で転送する (jtl.97)。
// 308 にするのは、301 では MCP のクライアントが転送の後の POST を GET に変えて失敗するため。
import type { Env } from './env';

// 旧い URL の /mcp から転送されてきた要求の印。MCP の応答に、接続先の移行の案内を足すために使う。
export const MOVED_FROM_PARAM = 'moved_from';

// 検証のワークフローが curl -fsS で送り、転送を追わない受け口。転送せずに処理する。
const NO_REDIRECT_PREFIXES = ['/internal/checks/', '/internal/macos-checks/'];

function legacyHosts(env: Env): string[] {
  return (env.LEGACY_HOSTS ?? '')
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
}

export function legacyRedirect(request: Request, env: Env): Response | null {
  const hosts = legacyHosts(env);
  if (hosts.length === 0) return null;
  const url = new URL(request.url);
  if (!hosts.includes(url.host.toLowerCase())) return null;
  // ORIGIN 自身のホストは転送しない。LEGACY_HOSTS と ORIGIN の設定を取り違えたときに、転送が無限に回らないようにするため。
  if (url.host.toLowerCase() === new URL(env.ORIGIN).host.toLowerCase()) return null;
  // 検証のワークフローは curl -fsS で送り、転送を追わない。旧い URL のままでも結果を失わないよう、転送せずに処理する。
  if (NO_REDIRECT_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return null;
  // 転送先は ORIGIN に固定し、パスとクエリだけを移す。パスを URL として解釈させると、//evil.example のようなパスで外へ飛ばせるため。
  const target = new URL(env.ORIGIN);
  target.pathname = url.pathname;
  target.search = url.search;
  if (url.pathname === '/mcp' || url.pathname.startsWith('/mcp/')) target.searchParams.set(MOVED_FROM_PARAM, 'legacy');
  return new Response(null, { status: 308, headers: { Location: target.toString() } });
}
