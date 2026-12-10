import { applyD1Migrations, env, reset } from 'cloudflare:test';
import { setupNetwork } from '@msw/cloudflare';
import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

export const network = setupNetwork();

beforeAll(() => {
  network.configure({
    // 未定義の外部呼び出しは、実ネットワークへ通さずに失敗させる。
    // 'error' の戦略は、パスの末尾が .json や .md などの要求を静的な資産とみなして外へ通すため、関数で受ける。
    onUnhandledFrame: async ({ frame, defaults }) => {
      // 'error' の戦略と同じく、未定義の要求の URL を出力する。関数を渡すと msw は既定のメッセージを出さない。
      // 失敗を握りつぶすコードを通っても、モックの書き漏らしにログで気づけるようにするため。
      await defaults.error();
      // msw は、投げられた Response でその要求を終える。Response.error() は、fetch をネットワークの失敗として
      // reject させる。Response 以外を投げると、msw は 500 の応答を返し、fetch は reject しない。
      if (frame instanceof HttpNetworkFrame) throw Response.error();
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
});

afterAll(() => {
  network.disable();
});
