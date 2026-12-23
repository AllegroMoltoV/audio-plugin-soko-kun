import { WorkerEntrypoint } from 'cloudflare:workers';
import type { Env } from './env';

const warehouse = 'audio';
type Entry = { id: number; repo: string; day: string | null; weekly: number | null; total: number | null };
type Publication = { warehouse: string; generation: number; entries: Entry[] };

function validCount(value: number | null) {
  return value !== null && Number.isSafeInteger(value) && value >= 0;
}

export async function publish(db: D1Database, packet: Publication) {
  const { generation, entries } = packet;
  if (
    packet.warehouse !== warehouse ||
    !Number.isSafeInteger(generation) ||
    generation < 1 ||
    !Array.isArray(entries) ||
    new Set(entries.map((e) => e.id)).size !== entries.length
  )
    throw new Error('Invalid publication');
  for (const e of entries) {
    const validDay =
      typeof e.day === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(e.day) &&
      Number.isFinite(Date.parse(e.day)) &&
      new Date(e.day).toISOString().slice(0, 10) === e.day;
    if (
      !Number.isSafeInteger(e.id) ||
      typeof e.repo !== 'string' ||
      !(
        (e.day === null && e.total === null && e.weekly === null) ||
        (validDay && validCount(e.total) && (e.weekly === null || validCount(e.weekly)))
      )
    )
      throw new Error('Invalid observation');
  }
  // Match the complete current roster in the same statement as the generation check.
  const result = await db
    .prepare(`UPDATE stats_publication SET generation=?1,entries=?2
   WHERE singleton=1 AND generation < ?1
   AND (SELECT count(*) FROM plugins WHERE removed=0)=json_array_length(?2)
   AND NOT EXISTS(SELECT 1 FROM json_each(?2) e LEFT JOIN plugins p
   ON p.github_repo_id=json_extract(e.value,'$.id') AND p.repo=json_extract(e.value,'$.repo')
   AND p.removed=0 WHERE p.id IS NULL)`)
    .bind(generation, JSON.stringify(entries))
    .run();
  if (result.meta.changes !== 1) throw new Error('Stale or incomplete publication');
}

export class Statistics extends WorkerEntrypoint<Env> {
  async targets(key: string) {
    if (key !== warehouse) throw new Error('Invalid warehouse');
    return (
      await this.env.DB.prepare(
        'SELECT github_repo_id AS id,owner,repo FROM plugins WHERE removed=0 ORDER BY github_repo_id',
      ).all()
    ).results;
  }
  async publish(packet: Publication) {
    await publish(this.env.DB, packet);
  }
}
