import { applyD1Migrations, env, reset } from 'cloudflare:test';
import { setupNetwork } from '@msw/cloudflare';
import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

export const network = setupNetwork();

// モックの無い外部呼び出しの記録。afterEach で 1 件でもあれば、そのテストを失敗にする。
// 本番のコードは外部呼び出しの失敗を捕まえるため、失敗させるだけでは、テストが意図しない失敗の分岐を通ったまま成功する。
const unhandledRequests: string[] = [];

// 記録を取り出して空にする。モックの無い外部呼び出しを意図して行うテストが、記録を確かめるために使う。
export function takeUnhandledRequests(): string[] {
  return unhandledRequests.splice(0);
}

beforeAll(() => {
  network.configure({
    // 未定義の外部呼び出しは、実ネットワークへ通さずに失敗させる。
    // 'error' の戦略は、パスの末尾が .json や .md などの要求を静的な資産とみなして外へ通すため、関数で受ける。
    onUnhandledFrame: ({ frame }) => {
      // msw は、投げられた Response でその要求を終える。Response.error() は、fetch をネットワークの失敗として
      // reject させる。Response 以外を投げると、msw は 500 の応答を返し、fetch は reject しない。
      if (frame instanceof HttpNetworkFrame) {
        unhandledRequests.push(`${frame.data.request.method} ${frame.data.request.url}`);
        throw Response.error();
      }
      throw new Error('モックの無い WebSocket の接続');
    },
  });
  network.enable();
});

beforeEach(async () => {
  // D1 と KV はテスト間で共有されるため、各テストの前に消してからマイグレーションを当て直す。
  await reset();
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
});

afterEach(() => {
  network.resetHandlers();
  const requests = takeUnhandledRequests();
  if (requests.length > 0) throw new Error(`モックの無い外部呼び出し:\n${requests.join('\n')}`);
});

afterAll(() => {
  network.disable();
});
