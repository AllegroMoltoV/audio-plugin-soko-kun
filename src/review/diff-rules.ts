// 乗っ取りの兆候のルールの検査 (docs/design/review-criteria.md の「乗っ取りの兆候」)。
// 掲載中の版から新しい版までの差分 (unified diff) の先頭だけを読み、当たった項目とファイルを返す。
// 差分が上限を超えたときは、変更されたファイルの一覧から計算した事実で diff-too-large を決める。
// tag-not-on-default-branch は差分ではなく版のコミットの位置で判定し (src/domain/release-checks.ts)、同じ一覧に保存する。
export type TooLargeFact = 'github-changed' | 'build-script-changed' | 'binary-added' | 'list-incomplete';

export interface DiffHit {
  rule:
    | 'diff-workflow-changed'
    | 'diff-binary-added'
    | 'diff-external-link'
    | 'diff-too-large'
    | 'tag-not-on-default-branch';
  file?: string;
  // diff-too-large に当たった事実。
  fact?: TooLargeFact;
}

// 当たりのファイル名の長さの上限。ファイル名は差分の見出しから取る作者側の文字列で、作者の AI に返すため、長い文を運ばせない。
export const MAX_HIT_FILE = 200;

const DIFF_HEADER = 'diff --git ';
const FILE_HEADER = /^diff --git a\/(\S+) b\/(\S+)$/;
const URL_PATTERN = /https?:\/\/[^\s"'<>()`\]]+/gi;
// ワークフローと、ワークフローが呼ぶ composite action とスクリプトの置き場所。見出しの行の a/ か b/ の側に現れれば当たる。
// git はパスに空白を含むと引用符を付けずに、非 ASCII を含むと引用符で囲んで見出しを出すが、この置き場所は ASCII のため
// どの形でもそのまま残る。直前を行頭・空白・引用符に限り、data/.github/workflows/ のような入れ子のパスには当てない。
const WORKFLOW_IN_HEADER = /(?:^diff --git |[\s"])[ab]\/\.github\/(?:workflows|actions|scripts)\//;
// 本サービス (移行の前後の両方のドメイン) と、README で SDK の文書へリンクする作者が多い規格の文書のホスト。
const ALLOWED_HOSTS = new Set([
  'audio-soko-kun.a11v.dev',
  'audio-soko-kun.allegromoltov.jp',
  'steinbergmedia.github.io',
  'cleveraudio.org',
  'lv2plug.in',
  'developer.apple.com',
]);

// このリポジトリを指す URL の判定。github.com と raw.githubusercontent.com で、owner と repo が一致するものに限る。
function isSameRepository(url: URL, owner: string, repo: string): boolean {
  const [first, second] = url.pathname.split('/').filter(Boolean);
  const host = url.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'raw.githubusercontent.com') return false;
  return (
    first?.toLowerCase() === owner.toLowerCase() && second?.toLowerCase().replace(/\.git$/, '') === repo.toLowerCase()
  );
}

function isAllowed(raw: string, owner: string, repo: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (ALLOWED_HOSTS.has(url.hostname.toLowerCase())) return true;
  return isSameRepository(url, owner, repo);
}

function collector(): { hits: DiffHit[]; add: (hit: DiffHit) => void } {
  const hits: DiffHit[] = [];
  const seen = new Set<string>();
  return {
    hits,
    add: (hit) => {
      const key = `${hit.rule}:${hit.fact ?? ''}:${hit.file ?? ''}`;
      if (seen.has(key)) return;
      seen.add(key);
      hits.push(hit);
    },
  };
}

// 差分の先頭で判定する。
export function checkDiff(diff: string, owner: string, repo: string): DiffHit[] {
  const { hits, add } = collector();
  let file: string | undefined;
  // バイナリは追加と変更だけを数え、削除は数えない (審査の基準の「追加または変更」)。削除は deleted file mode の行だけで
  // 判定する。Binary files の行の末尾で判定すると、名前が " and /dev/null" で終わるファイルの追加を削除と取り違えるため。
  let deleted = false;
  // 変更の塊 (@@ の行から次のファイルの見出しまで) の中か。中では + で始まる行をすべて追加の行とする。
  // 本文が ++ で始まる行を足すと差分では +++ になるため、+++ の行を見出しとして読み飛ばすのは塊の外に限る。
  let inHunk = false;
  for (const line of diff.split('\n')) {
    // 見出しは、パスを取り出せない形 (空白や非 ASCII を含むパス) でも必ずファイルの区切りとして扱う。
    // 区切りを読み飛ばすと、前のファイルの状態を持ち越して、ワークフローの変更とバイナリの追加を逃すため。
    if (line.startsWith(DIFF_HEADER)) {
      file = (FILE_HEADER.exec(line)?.[2] ?? line.slice(DIFF_HEADER.length)).slice(0, MAX_HIT_FILE);
      deleted = false;
      inHunk = false;
      if (WORKFLOW_IN_HEADER.test(line)) add({ rule: 'diff-workflow-changed', file });
      continue;
    }
    if (line.startsWith('@@')) {
      inHunk = true;
      continue;
    }
    if (!inHunk && line.startsWith('deleted file mode')) {
      deleted = true;
      continue;
    }
    if (!inHunk && (line.startsWith('Binary files ') || line === 'GIT binary patch')) {
      if (!deleted) add({ rule: 'diff-binary-added', file });
      continue;
    }
    if (line.startsWith('+') && (inHunk || !line.startsWith('+++'))) {
      for (const match of line.matchAll(URL_PATTERN)) {
        if (!isAllowed(match[0], owner, repo)) add({ rule: 'diff-external-link', file });
      }
    }
  }
  return hits;
}

export interface ChangedFile {
  path: string;
  previousPath?: string;
  status: 'added' | 'removed' | 'modified' | 'renamed' | 'copied' | 'changed' | 'unchanged';
  // GitHub が差分の本文を持たず、行の増減も 0 のファイル。バイナリのファイルがこの形になる。
  binary: boolean;
}

// ビルドの手順を変えられるファイル。ビルドの設定、依存の宣言、サブモジュールの取得元、シェルのスクリプト。
const BUILD_SCRIPT =
  /(^|\/)(CMakeLists\.txt|Cargo\.toml|build\.rs|meson\.build|meson_options\.txt|meson\.options|vcpkg\.json|vcpkg-configuration\.json|Makefile|GNUmakefile|premake5\.lua|conanfile\.(txt|py)|\.gitmodules)$|\.(cmake|mk|jucer|sh|ps1|bat|cmd)$/i;
// 拡張子でバイナリとみなすファイル。GitHub がバイナリと判定したファイルも数える。
const BINARY_EXTENSION =
  /\.(dll|so|dylib|a|lib|o|obj|exe|msi|pkg|dmg|zip|7z|rar|tar|gz|xz|bz2|bin|clap|vst|vst3|aaxplugin|component|jar|wasm|node)$/i;
const MAX_FACT_FILES = 5;

// 差分が上限を超えたときの事実。どれかに当たれば diff-too-large として確認待ちにする。当たらなければ何も返さない。
// files が null のときは、一覧を取得できなかったものとして扱う。
export function tooLargeHits(files: ChangedFile[] | null, complete: boolean): DiffHit[] {
  const { hits, add } = collector();
  if (files === null || !complete) add({ rule: 'diff-too-large', fact: 'list-incomplete' });
  const facts: Array<[TooLargeFact, (file: ChangedFile) => boolean]> = [
    ['github-changed', (f) => f.path.startsWith('.github/') || (f.previousPath ?? '').startsWith('.github/')],
    ['build-script-changed', (f) => BUILD_SCRIPT.test(f.path) || BUILD_SCRIPT.test(f.previousPath ?? '')],
    [
      'binary-added',
      (f) => f.status !== 'removed' && f.status !== 'unchanged' && (f.binary || BINARY_EXTENSION.test(f.path)),
    ],
  ];
  for (const [fact, matches] of facts) {
    for (const entry of (files ?? []).filter(matches).slice(0, MAX_FACT_FILES)) {
      add({ rule: 'diff-too-large', fact, file: entry.path });
    }
  }
  return hits;
}
