// 手順 1 の前提確認: 外部 fetch のモックと D1 のマイグレーションが、この環境の Workers ランタイム上で動く。
import { env } from 'cloudflare:test';
import { HttpResponse, http } from 'msw';
import { expect, it } from 'vitest';
import { network, takeUnhandledRequests } from './setup';

it('外部 fetch をモックできる', async () => {
  network.use(http.get('https://api.github.com/zen', () => HttpResponse.text('mocked')));
  const response = await fetch('https://api.github.com/zen');
  expect(await response.text()).toBe('mocked');
});

it('未定義の外部 fetch は失敗する', async () => {
  await expect(fetch('https://example.com/unhandled')).rejects.toThrow();
  expect(takeUnhandledRequests()).toEqual(['GET https://example.com/unhandled']);
});

// msw は、パスの末尾が静的な資産の拡張子の要求を、未定義でも外へ通すことがある。GitHub の contents API の
// .audio-soko-kun/config.json のような要求が実ネットワークへ出ないことを確かめる。
it.each(['json', 'md', 'zip'])('パスの末尾が .%s の未定義の外部 fetch も失敗する', async (extension) => {
  await expect(fetch(`https://example.com/unhandled.${extension}`)).rejects.toThrow();
  expect(takeUnhandledRequests()).toEqual([`GET https://example.com/unhandled.${extension}`]);
});

it('D1 のマイグレーションが適用される', async () => {
  const row = await env.DB.prepare(
    "SELECT count(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'plugins'",
  ).first<{ n: number }>();
  expect(row?.n).toBe(1);
});
