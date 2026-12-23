import { env } from 'cloudflare:test';
import { expect, it } from 'vitest';
import { loadAllViews } from '../src/domain/catalog';
import { publish } from '../src/statistics';

it('別倉庫・不完全な対象・古い配信を拒否し、確定した世代だけを表示する', async () => {
  const db = env.DB;
  await db
    .prepare(`INSERT INTO plugins(id,github_repo_id,owner,repo,license_spdx,submitter_github_id,created_at,updated_at,last_synced_at)
 VALUES ('example-user/example',7,'example-user','example','MIT',1,'2026-01-01','2026-01-01','2026-01-01')`)
    .run();
  const packet = {
    warehouse: 'audio',
    generation: 2,
    entries: [{ id: 7, repo: 'example', day: '2026-01-01', total: 8, weekly: 4 }],
  };
  await expect(publish(db, { ...packet, warehouse: 'obs' })).rejects.toThrow('Invalid publication');
  await expect(publish(db, { ...packet, entries: [] })).rejects.toThrow('Stale or incomplete publication');
  await publish(db, packet);
  expect((await loadAllViews(env))[0]?.downloads).toBeNull();
  await db.prepare("UPDATE stats_publication SET mode='live'").run();
  await expect(publish(db, { ...packet, generation: 1 })).rejects.toThrow('Stale or incomplete publication');
  expect((await loadAllViews(env))[0]?.downloads).toMatchObject({ total: 8, weekly: 4 });
});
