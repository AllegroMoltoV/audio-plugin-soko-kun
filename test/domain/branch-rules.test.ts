// repository-protection の入力の取得。危険側は、既定のブランチの名前の取り違えや取得の失敗で、規則を読めないまま
// 判定が黙って判定不能に固定されること。
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { Budget } from '../../src/budget';
import { collectReviewFiles } from '../../src/domain/release-checks';
import { GitHubClient, GitHubError } from '../../src/github';
import { judgeByRules } from '../../src/review/rules';
import { releaseCheckHandlers } from '../fixtures/github';
import { network } from '../setup';

const github = () => new GitHubClient(new Budget(), { kind: 'user', token: 'token' });
const protection = (snapshot: Parameters<typeof judgeByRules>[0]) =>
  judgeByRules(snapshot).find((entry) => entry.id === 'repository-protection')?.result;
const base = 'https://api.github.com/repos/:owner/:repo';
// 個々のテストの handler を先に置き、releaseCheckHandlers の既定の応答より優先させる。README は無いものとして返す。
const use = (...handlers: Parameters<typeof network.use>) =>
  network.use(
    ...handlers,
    http.get(`${base}/readme`, () => new HttpResponse(null, { status: 404 })),
    ...releaseCheckHandlers(),
  );
const protectedRules = [
  { type: 'deletion', ruleset_source_type: 'Repository', ruleset_id: 1 },
  { type: 'non_fast_forward', ruleset_source_type: 'Repository', ruleset_id: 1 },
  {
    type: 'pull_request',
    ruleset_source_type: 'Organization',
    ruleset_id: 2,
    parameters: { required_approving_review_count: 0 },
  },
];

describe('collectReviewFiles の既定のブランチの規則', () => {
  it('リポジトリから既定のブランチの名前を得て、その名前の規則を読む', async () => {
    const requested: string[] = [];
    use(
      http.get(base, () => HttpResponse.json({ default_branch: 'release/1.x' })),
      http.get(`${base}/rules/branches/*`, ({ request }) => {
        const url = new URL(request.url);
        requested.push(`${url.pathname}?${url.searchParams.toString()}`);
        return HttpResponse.json(protectedRules);
      }),
    );
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(requested).toEqual(['/repos/owner/plugin/rules/branches/release/1.x?per_page=100']);
    expect(collected.branchRules).toMatchObject({ readable: true, truncated: false });
    expect(protection(collected)).toBe('met');
  });

  it('既定のブランチの名前を渡されたら、リポジトリを取得しない', async () => {
    const calls: string[] = [];
    use(
      http.get(base, () => {
        calls.push('repo');
        return new HttpResponse(null, { status: 500 });
      }),
      http.get(`${base}/rules/branches/main`, () => HttpResponse.json(protectedRules)),
    );
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0', 'main');
    expect(calls).toEqual([]);
    expect(protection(collected)).toBe('met');
  });

  it('既定のブランチの名前を得られなければ、規則を読めなかったものとして判定不能にする', async () => {
    use(http.get(base, () => HttpResponse.json({ name: 'plugin' })));
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(collected.branchRules).toEqual({ readable: false });
    expect(protection(collected)).toBe('unclear');
  });

  it('規則の取得が 404 なら、規則を読めなかったものとして判定不能にする', async () => {
    use(http.get(`${base}/rules/branches/*`, () => new HttpResponse(null, { status: 404 })));
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(collected.branchRules).toEqual({ readable: false });
    expect(protection(collected)).toBe('unclear');
  });

  // 401 と、x-ratelimit-remaining が 0 でない 403 は、src/github.ts の classify で forbidden になる。
  it.each([401, 403])('規則の取得が %i なら、規則を読めなかったものとして判定不能にする', async (status) => {
    use(http.get(`${base}/rules/branches/*`, () => new HttpResponse(null, { status })));
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(collected.branchRules).toEqual({ readable: false });
    expect(protection(collected)).toBe('unclear');
  });

  it.each([404, 401, 403])(
    '既定のブランチの名前を得るリポジトリの取得が %i なら、規則を問い合わせずに判定不能にする',
    async (status) => {
      const calls: string[] = [];
      use(
        http.get(base, () => new HttpResponse(null, { status })),
        http.get(`${base}/rules/branches/*`, () => {
          calls.push('rules');
          return HttpResponse.json(protectedRules);
        }),
      );
      const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
      expect(calls).toEqual([]);
      expect(collected.branchRules).toEqual({ readable: false });
      expect(protection(collected)).toBe('unclear');
    },
  );

  // 1 ページの上限まで返ったときは、読まなかった規則に 3 つのどれかがあるかもしれないため、満たさないとしない。
  it('規則が 1 ページの上限の 100 件まで返り、3 つがそろわなければ判定不能にする', async () => {
    const many = Array.from({ length: 100 }, () => ({ type: 'required_signatures' }));
    use(http.get(`${base}/rules/branches/*`, () => HttpResponse.json(many)));
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(collected.branchRules).toMatchObject({ readable: true, truncated: true });
    expect(protection(collected)).toBe('unclear');
  });

  it('配列でない応答は規則が無いものとして、満たさない側に倒す', async () => {
    use(http.get(`${base}/rules/branches/*`, () => HttpResponse.json({ message: 'unexpected' })));
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(collected.branchRules).toEqual({ readable: true, truncated: false, rules: [] });
    expect(protection(collected)).toBe('not_met');
  });

  // GitHub 全体の障害やレート制限を判定不能として保存せず、検査の試行として次の起動でやり直すため。
  it.each([
    [503, 'unavailable'],
    [429, 'rate_limited'],
  ])('規則の取得が %i なら、判定不能にせず例外を投げ直す', async (status, kind) => {
    use(http.get(`${base}/rules/branches/*`, () => new HttpResponse(null, { status })));
    const error = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(GitHubError);
    expect((error as GitHubError).kind).toBe(kind);
  });

  it.each([
    [503, 'unavailable'],
    [429, 'rate_limited'],
  ])('既定のブランチの名前を得るリポジトリの取得が %i なら、判定不能にせず例外を投げ直す', async (status, kind) => {
    use(http.get(base, () => new HttpResponse(null, { status })));
    const error = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(GitHubError);
    expect((error as GitHubError).kind).toBe(kind);
  });

  it('URL のパスに使えない文字を含む既定のブランチの名前は、規則を問い合わせずに判定不能にする', async () => {
    const calls: string[] = [];
    use(
      http.get(base, () => HttpResponse.json({ default_branch: 'feature/ü' })),
      http.get(`${base}/rules/branches/*`, () => {
        calls.push('rules');
        return HttpResponse.json([]);
      }),
    );
    const collected = await collectReviewFiles(github(), 'owner', 'plugin', 'v1.0.0');
    expect(calls).toEqual([]);
    expect(protection(collected)).toBe('unclear');
  });
});
