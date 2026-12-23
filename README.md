# Audio Plugin Soko-kun (音のプラグイン倉庫くん)

[![Audio Plugin Soko-kun MCP connector](https://glama.ai/mcp/connectors/io.github.AllegroMoltoV/audio-plugin-soko-kun/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.AllegroMoltoV/audio-plugin-soko-kun)
[![a11v lab](https://a11v.dev/badge.svg)](https://a11v.dev/audio-soko-kun)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/VST_Compatible_Logo_Steinberg_negative.png">
  <img src="docs/images/VST_Compatible_Logo_Steinberg.png" alt="VST Compatible" width="120">
</picture>

VST® is a registered trademark of Steinberg Media Technologies GmbH.

[English](#english) | [日本語](#日本語)

## English

Audio Plugin Soko-kun is an independent, open registry of open-source audio plugins in VST 3, CLAP, LV2 and Audio Unit formats. Like its sibling [Plugin Soko-kun](https://github.com/AllegroMoltoV/plugin-soko-kun) for OBS Studio, it is designed MCP-first, so AI coding agents such as Claude Code and Codex can search for plugins and register GitHub repositories directly. A read-only web catalog is also provided at https://audio-soko-kun.a11v.dev.

This project is an unofficial service that is not affiliated with Steinberg Media Technologies GmbH, the CLAP project, Apple, or the LV2 project.

### Background

Malware disguised as cracked audio plugins has been reported repeatedly, and in 2026 an OBS Studio plugin forum saw author accounts taken over and published files replaced. Audio Plugin Soko-kun does not host files. It links to the files that authors publish on GitHub Releases, and lists a version only if the release is immutable, every file in the release, including installers that are not linked, has a build provenance attestation from the repository's own release workflow, a zip archive contains a VST 3, CLAP, LV2 or Audio Unit bundle and no archive contains a VST 2 plugin, the repository has an OSI- or FSF-approved open-source license at the release tag, no file is a known malware sample in MalwareBazaar, and macOS bundles are signed with a Developer ID and notarized. LV2 bundles for macOS are not linked, because Gatekeeper does not assess them. It also reviews the repository's development practices against published [review criteria](docs/design/review-criteria.md) (in Japanese). Passing the checks does not guarantee that a plugin is safe.

### Usage

Connect an MCP client to `https://audio-soko-kun.a11v.dev/mcp`.

```sh
# Claude Code
claude mcp add --transport http audio-plugin-soko-kun https://audio-soko-kun.a11v.dev/mcp

# Codex
codex mcp add audio-plugin-soko-kun --url https://audio-soko-kun.a11v.dev/mcp
```

If you registered the old URL `https://audio-soko-kun.allegromoltov.jp/mcp`, remove it with `claude mcp remove <name>` or `codex mcp remove <name>`, then add the new URL. With the old URL, signing in fails. If you installed the Claude Code plugin `audio-soko-kun-plugin-dev` for authors, run `claude plugin marketplace update audio-plugin-soko-kun` and `claude plugin update audio-soko-kun-plugin-dev@audio-plugin-soko-kun`, then restart Claude Code.

Searching and viewing details work without signing in. To register a repository you administer, sign in with GitHub first: run `/mcp` in Claude Code, or `codex mcp login audio-plugin-soko-kun` in Codex. Then ask, for example, "Register the audio plugin in this GitHub repository". New releases are picked up automatically. Authors can ask, for example, "Check whether my plugin meets the listing conditions" before a release, and "Is the new release of my plugin listed?" after it.

Authors who build plugins with Claude Code can install the skill `audio-plugin-dev`. It describes the process of developing and publishing an audio plugin. The plugin also registers the MCP server above.

```sh
claude plugin marketplace add AllegroMoltoV/audio-plugin-soko-kun
claude plugin install audio-soko-kun-plugin-dev@audio-plugin-soko-kun
```

The listing conditions, the security policy, and how to report a problem are on the website: [What is Audio Plugin Soko-kun?](https://audio-soko-kun.a11v.dev/about?lang=en), [Listing policy](https://audio-soko-kun.a11v.dev/policy?lang=en), [Submit a plugin](https://audio-soko-kun.a11v.dev/submit?lang=en), [Security and disclaimer](https://audio-soko-kun.a11v.dev/security?lang=en), [Report](https://audio-soko-kun.a11v.dev/report?lang=en).

### Contents

See [how weekly rankings are calculated and filtered](docs/design/architecture.md#ダウンロード統計の分担) (in Japanese).

| Path | Contents |
| --- | --- |
| `docs/INDEX.md` | Index of the documents |
| `docs/decisions/` | Architecture decision records |
| `docs/design/` | Design documents |
| `docs/glossary.md` | Glossary |
| `docs/operations/` | Operations guides (deployment, admin commands, local development, incident response, backup, MCP Registry listing) |
| `src/` | Cloudflare Worker: web catalog, MCP server, checks and sync |
| `public/` | Static files: service logo, sharing image, VST Compatible logo |
| `migrations/` | D1 schema migrations |
| `scripts/` | Admin commands and maintenance scripts |
| `test/` | Automated tests |
| `.github/workflows/` | CI, deployment and verification workflows run on GitHub Actions |
| `.github/scripts/` | Scripts run by the verification workflows: archive inspection, macOS signing judgment, network API and document scans |
| `.claude-plugin/marketplace.json` | Claude Code plugin marketplace of this repository |
| `plugins/audio-soko-kun-plugin-dev/` | Claude Code plugin with the author skill `audio-plugin-dev` and its project template |
| `server.json` | Listing definition for the official MCP Registry |
| `glama.json` | Maintainer of the Glama listing |
| `LICENSE` | MIT License |

### AI disclosure

This service was developed with Anthropic Claude Code in almost every step. The same applies to Plugin Soko-kun, on which it is based, and to the seed plugin simple-pitchshift-audio. The author decided the requirements and design policies and checked the web pages, documents, and plugin behavior. Each change is merged after review by a separate Claude Code agent.

### License

MIT License. See [LICENSE](LICENSE). The VST Compatible logo images (`docs/images/VST_Compatible_Logo_Steinberg*.png` and their copies `public/images/vst-compatible*.png`) are trademarks of Steinberg Media Technologies GmbH and are not covered by the MIT License.

## 日本語

音のプラグイン倉庫くんは、VST 3・CLAP・LV2・Audio Unit のオープンソースのオーディオプラグインを掲載する、独立した非公式のレジストリです。OBS Studio 向けの[配信プラグイン倉庫くん](https://github.com/AllegroMoltoV/plugin-soko-kun)の姉妹で、MCP を主な操作手段にします。Claude Code や Codex などの AI のコーディングエージェントから、プラグインを探したり、GitHub のリポジトリを登録したりできます。閲覧専用の Web カタログを https://audio-soko-kun.a11v.dev で提供しています。

Steinberg Media Technologies GmbH、CLAP のプロジェクト、Apple、LV2 のプロジェクトとは関係のない非公式のサービスです。

### 背景

クラック版のオーディオプラグインを装うマルウェアが、繰り返し報告されています。2026 年には、OBS Studio のプラグインの掲示板で作者のアカウントが乗っ取られ、公開中のファイルが差し替えられました。

音のプラグイン倉庫くんは、ファイルを預かりません。作者が GitHub Releases で公開したファイルへ案内します。版を掲載するのは、次の条件をすべて満たすときです。

- リリースが不変 (immutable release) である
- リリースのすべてのファイルに、そのリポジトリのリリースのワークフローによる build provenance の証明がある。案内しないインストーラーも含む
- zip のアーカイブに VST 3・CLAP・LV2・Audio Unit のいずれかのバンドルがあり、どのアーカイブにも VST 2 のプラグインが無い
- リリースのタグの時点のリポジトリのライセンスが、OSI か FSF が認めるオープンソースのライセンスである
- どのファイルも、MalwareBazaar に既知のマルウェアとして登録されていない
- macOS 向けのバンドルに、Developer ID の署名と Apple の公証がある。macOS の LV2 のバンドルは、Gatekeeper が判定しないため案内しない

あわせて、公開した[審査の基準](docs/design/review-criteria.md)にしたがって、リポジトリの開発の実践をレビューします。検査を通っても、プラグインの安全を保証するものではありません。

### 内容物

[ダウンロード統計の分担](docs/design/architecture.md#ダウンロード統計の分担)に、週間ランキングの集計と掲載条件をまとめています。

| パス | 内容 |
| --- | --- |
| `docs/INDEX.md` | 文書の索引 |
| `docs/decisions/` | 設計判断の記録 |
| `docs/design/` | 設計文書 |
| `docs/glossary.md` | 用語集 |
| `docs/operations/` | 運用の手順 (配備・管理コマンド・ローカルでの開発・侵害の対応・バックアップ・MCP Registry への登録) |
| `src/` | Cloudflare Worker の本体。Web カタログ・MCP サーバー・検査と同期 |
| `public/` | 静的なファイル。サービスのロゴ・共有のときの画像・VST Compatible ロゴ |
| `migrations/` | D1 のスキーマのマイグレーション |
| `scripts/` | 管理コマンドと保守用のスクリプト |
| `test/` | 自動テスト |
| `.github/workflows/` | GitHub Actions で実行する CI・配備・検証のワークフロー |
| `.github/scripts/` | 検証のワークフローが実行するスクリプト。アーカイブの中身の検査・macOS の署名と公証の判定・通信の API と文書の照合 |
| `.claude-plugin/marketplace.json` | このリポジトリを Claude Code のプラグインのマーケットプレイスにする定義 |
| `plugins/audio-soko-kun-plugin-dev/` | 作者向けのスキル `audio-plugin-dev` とプロジェクトの雛形を含む Claude Code のプラグイン |
| `server.json` | 公式の MCP Registry への登録の定義 |
| `glama.json` | Glama の掲載の保守者 |
| `LICENSE` | MIT License |

### 使い方

MCP クライアントを `https://audio-soko-kun.a11v.dev/mcp` に接続します。

```sh
# Claude Code
claude mcp add --transport http audio-plugin-soko-kun https://audio-soko-kun.a11v.dev/mcp

# Codex
codex mcp add audio-plugin-soko-kun --url https://audio-soko-kun.a11v.dev/mcp
```

旧い URL `https://audio-soko-kun.allegromoltov.jp/mcp` を登録している場合は、`claude mcp remove <名前>` か `codex mcp remove <名前>` で消してから、新しい URL を登録します。旧い URL のままではサインインできません。作者向けの Claude Code のプラグイン `audio-soko-kun-plugin-dev` を入れている場合は、`claude plugin marketplace update audio-plugin-soko-kun` と `claude plugin update audio-soko-kun-plugin-dev@audio-plugin-soko-kun` を実行し、Claude Code を再起動します。

検索と詳細の取得は、サインインなしで使えます。自分が管理するリポジトリを登録するときは、先に GitHub でサインインします。Claude Code では `/mcp` を、Codex では `codex mcp login audio-plugin-soko-kun` を実行します。そのうえで「この GitHub リポジトリのオーディオプラグインを登録して」のように話しかけます。新しいリリースは自動で取り込みます。作者は、リリースの前に「このプラグインの掲載の条件を確かめて」、リリースのあとに「新しい版の掲載の状況を確かめて」のように話しかけて確かめられます。

Claude Code でプラグインを作る作者は、スキル `audio-plugin-dev` を入れられます。オーディオプラグインを開発し、公開するまでのプロセスを扱います。このプラグインは、上の MCP サーバーも登録します。

```sh
claude plugin marketplace add AllegroMoltoV/audio-plugin-soko-kun
claude plugin install audio-soko-kun-plugin-dev@audio-plugin-soko-kun
```

掲載の条件、セキュリティの方針、問題の通報の方法は Web サイトに記載しています。[音のプラグイン倉庫くんとは？](https://audio-soko-kun.a11v.dev/about)、[掲載ポリシー](https://audio-soko-kun.a11v.dev/policy)、[プラグインを登録する](https://audio-soko-kun.a11v.dev/submit)、[セキュリティと免責](https://audio-soko-kun.a11v.dev/security)、[通報](https://audio-soko-kun.a11v.dev/report) を参照してください。

### AI 利用開示

本サービスは、ほぼすべての工程で Anthropic Claude Code を使って開発しました。もとにした配信プラグイン倉庫くんと、シードのプラグイン simple-pitchshift-audio も同じです。作者は要件と設計の方針を決め、Web の画面・文書・プラグインの動作を確認しました。変更は、別の Claude Code のエージェントのレビューを経て取り込みます。

### ライセンス

MIT License です。[LICENSE](LICENSE) を参照してください。VST Compatible ロゴの画像 (`docs/images/VST_Compatible_Logo_Steinberg*.png` と、その複製の `public/images/vst-compatible*.png`) は Steinberg Media Technologies GmbH の商標で、MIT License の対象外です。

## 更新履歴

### 0.1.54 (2026-12-13)

- 審査の `attestation` の直し方の文で、証明はリリースのタグで動いたワークフローのジョブで作ると書きました。例として、リリースを作るジョブを挙げています。審査はソースの参照が `refs/tags/<タグ>` であることを求めるため、`main` への push で作った証明は通りません。作者向けのスキル `audio-plugin-dev` も、同じ趣旨で 1.0.12 にしています。配信プラグイン倉庫くんの 0.3.32 と同じ趣旨です。

### 0.1.53 (2026-12-12)

- 定期処理が予算切れ以外の例外で終わった起動も、管理者の Discord に知らせるようにしました。通知には例外の名前だけを載せます。
- 運用の文書を今の設定と実装に合わせました。environment `production` の管理者の例外、検証のワークフローの予備の schedule の実際、侵害の対応の手順を直しています。
- 2 件とも、配信プラグイン倉庫くんの 0.3.31 と同じ趣旨です。

### 0.1.52 (2026-12-12)

- MalwareBazaar の照会でマルウェアと判定した起動で掲載の期間の記録が失敗し、同じ起動の同期がその配布物をリリースから外すと、プラグインが停止にならなかった不具合を直しました。照会の結果を書くときにも、マルウェアを検出した版を記録します。
- 告知ページの案内から掲載の期間の句を除き、配布物の SHA-256 で判断してもらう形にしました。掲載の期間の記録が、実際の掲載より遅れて始まるためです。侵害の対応の手順も、これに合わせて直しました。
- 2 件とも、配信プラグイン倉庫くんの 0.3.30 と同じ趣旨です。

### 0.1.51 (2026-12-12)

- 作者向けのスキル `audio-plugin-dev` を、各段階の終わりに成り立つ状態を審査の ID とともに書く形に書き直しました (スキル 1.0.11)。条件の中身と直し方は審査の基準と確認のモードに任せ、分量は前の 14% になりました。サイトの 7 言語の案内、llms.txt、スキルの説明を、オーディオプラグインを開発し、公開するまでのプロセスを扱うスキル、という説明に合わせました。配信プラグイン倉庫くんの 0.3.29 と同じ趣旨です。

### 0.1.50 (2026-12-11)

- 推奨の項目 `repository-protection` を、作者の意図しない変更から既定のブランチを守る目的で定め直しました。既定のブランチに適用される有効な規則に、PR の必須・強制 push の禁止・削除の禁止があれば満たし、承認の人数は問いません。タグの ruleset は条件から外しました。配信プラグイン倉庫くんの 0.3.28 と同じ趣旨です。

### 0.1.49 (2026-12-10)

- 定期処理の異常を、管理者の Discord のチャンネルへ知らせるようにしました。対象は、定期処理が予算切れで途中で止まった起動と、同期の成功が 0 件で失敗が 3 件以上の起動です。同じ異常の通知は 24 時間に 1 回までで、異常が続く間は 24 時間ごとに知らせ直します。配信プラグイン倉庫くんの 0.3.25 と同じ趣旨です。あわせて、削除済みか非公開のプラグインの同期を、同期の成功に数えないようにしました。

### 0.1.48 (2026-12-10)

- マルウェアを検出した版のあるプラグインで、その配布物がリリースから外されると、プラグインの停止が解けて掲載に戻る不具合を直しました。マルウェアを検出した版の記録があれば、配布物の有無によらず停止のまま残します。あわせて、管理者が版を止めたあとに、プラグインの概要が GitHub の説明に追従し始める不具合を直しました。止めた版がある間は、それより新しい版が掲載されるまで概要を固定します。

### 0.1.47 (2026-12-10)

- 画面の下部にある姉妹サービスの配信プラグイン倉庫くんへのリンクを、配信プラグイン倉庫くんの新しいドメイン `https://soko-kun.a11v.dev` にしました。これまでのリンク先 `https://soko-kun.allegromoltov.jp` からも転送されていたため、リンクの行き先は変わりません。

### 0.1.46 (2026-12-10)

- 音のプラグイン倉庫くんのドメインを `https://audio-soko-kun.a11v.dev` に移しました。旧いドメイン `https://audio-soko-kun.allegromoltov.jp` へのアクセスは、同じページへ 308 で転送します。
- MCP の接続先は `https://audio-soko-kun.a11v.dev/mcp` です。旧い URL を登録したままでは作者のツールにサインインできないため、登録し直してください。旧い URL のまま接続している AI エージェントには、登録のし直しを案内します。

### 0.1.45 (2026-12-10)

- 音のプラグイン倉庫くんを新しいドメイン `audio-soko-kun.a11v.dev` へ移す準備として、新しいドメインでも配信を始めました。正規の URL はまだ `audio-soko-kun.allegromoltov.jp` です。
- あわせて、移した後に旧いドメインへの要求を新しいドメインへ 308 で転送する仕組みと、旧い URL のまま MCP に接続している AI エージェントへ登録のし直しを案内する仕組みを入れました。どちらも、移すまでは働きません。

### 0.1.44 (2026-12-09)

- 定期処理で、件数に上限のある 4 段 (掲載の期間の記録・ダウンロード数の記録と README の照合・説明文の機械翻訳・表示用の画像の作成) を同期より先に行い、同期を最後に回して残りの予算を使うようにしました。掲載のプラグインが 20 件ほどを超えても、同期に予算を取られず、ダウンロード数の記録・翻訳・表示用の画像の作成が進みます。
- 4 段で予算の超過が出ても同期へ進み、予算以外の例外が出ても同期を行ってから起動を失敗として終えます。同期がレート制限で止まった起動でダウンロード数の記録を飛ばす条件は、ダウンロード数の記録が同期より先になったため外しました。
- 同期が更新した内容を 4 段が使うのは、次の起動になります。段の順序は、派生元の配信プラグイン倉庫くんと異なります。

### 0.1.43 (2026-12-09)

- 定期処理で、同期の間に、同期の後の 4 段 (掲載の期間の記録・ダウンロード数の記録と README の照合・説明文の機械翻訳・表示用の画像の作成) が使う D1 のクエリの最大数 9 件を取り分けるようにしました。掲載のプラグインが増えても、後の 4 段が毎回 D1 の予算を得ます。配信プラグイン倉庫くんの 0.3.22 と同じ趣旨です。
- 変化の無いプラグインだけの起動では、1 回で同期できる件数は変わりません。外部呼び出しの配分は変えていません。

### 0.1.42 (2026-12-08)

- 詳細ページのダウンロードの枠に「説明と使い方を見る (GitHub)」のボタンを足し、配布物のボタンの後ろに 1 つ置いて、リポジトリの README の位置を開くようにしました。配信プラグイン倉庫くんの 0.3.17 と同じ趣旨です。
- ダウンロードの枠で、配布物と配布物の間の点線を外し、余白だけで分けるようにしました。
- ダウンロードボタンの文言を「GitHub からダウンロード」から、配布物の OS を入れた「Windows 版をダウンロード」の形に変えました。配信プラグイン倉庫くんの 0.3.18 と同じ文言です。

### 0.1.41 (2026-11-27)

- AI モードへ渡す質問の文に、製品の URL を含めるよう依頼する 1 文を足し、カタログの URL から言語の指定を外しました。中国語の空欄のときの文を直しました。配信プラグイン倉庫くんの 0.3.16 と同じ趣旨です。

### 0.1.40 (2026-11-27)

- 検索欄の横に「Google AI で検索」のボタンを足しました。検索欄の文を Google の AI モードに渡し、本サービスに掲載されているオーディオプラグインから合うものを別のタブで答えてもらいます。プラグインの名前を知らなくても、やりたいことを自分の言葉で書いて探せます。送った文は保存せず、プライバシーポリシーにその旨を書きました。配信プラグイン倉庫くんの 0.3.14 と同じ趣旨です。
- 検索のボタンに「検索」の文字を足し、AI のボタンと同じ見た目で並べました。上部の帯では、どの幅でもサービス名を 1 行に置き、検索欄と言語のボタンを次の行に並べます。幅 760 px 以下では、2 つのボタンを入力欄の次の行に置き、上部の帯の言語のボタンをサービス名の次の行の右端に置きます。配信プラグイン倉庫くんの 0.3.15 と同じ趣旨です。

### 0.1.39 (2026-11-24)

- 同期とダウンロード数の記録で、1 つのリポジトリが GitHub の応答の異常や通信の失敗を返し続けても、ほかのプラグインの処理を止めないようにしました。これまでは、5xx を受けると、その起動の同期を止めていました。さらに、同期が止まると、ダウンロード数の記録と README の照合も行いませんでした。そのため、1 つのリポジトリが失敗し続けると、すべてのプラグインの処理が毎回止まりました。失敗したプラグインは次へ回します。成功を挟まずに GitHub の利用不可 (5xx など) が 3 件続いたときだけ、GitHub 全体の障害として同期を止めます。ダウンロード数の記録は、失敗したプラグインを記録せずに次へ進み、同期が GitHub の障害で止まった起動でも行います。記録しなかった数は、定期処理のログの `downloadsFailed` に出ます。README の照合は、通信の失敗でも、掲載中のプラグインを確認待ちにせず、記録ごと次の起動へ回します。
- 運営者以外の作者がプラグインを登録したら、管理者へ Discord で知らせるようにしました。派生元の ADR 0019 の原則に照らした改善のうち、運営者以外の作者が来てから影響するものに着手する時点を、管理者が知るためです。通知の本文は、確認待ちと登録が重なっても Discord の上限の 2,000 文字に収めます。

### 0.1.38 (2026-11-23)

- 証明の検証で、GitHub や Sigstore の一時的な障害を、本物の検証の失敗と区別するようにしました。これまでは、`gh attestation verify` が 5xx・レート制限・通信の失敗で終わっても、終了コードが 1 で失敗の種類を区別できないため、すべて `failed` (`verification_failed`) になり、作者の待ち (`attestation_failed`) になっていました。管理者も戻せませんでした。検証を 3 段に分け、信頼の根の取得 (`gh attestation trusted-root`)、証明の取得 (`gh attestation download`)、通信を使わない照合の順に行います。証明の取得で HTTP 404 か SLSA の証明が無いときだけ `no_attestation` の `failed` にし、取得に失敗したときと信頼の根を取得できなかったときは `error` (`attestation_fetch_failed`・`trust_root_unavailable`) にして試行を数えます。上限に達した版は、管理者の待ち (`check_retries_exhausted`) になります。
- 証明の検証のスクリプトが想定外に失敗しても、ほかの配布物の処理を止めず、その配布物の証明を `error` (`attestation_check_failed`) として送るようにしました。検証の手順は `.github/scripts/verify-attestation.sh` にまとめ、`.github/scripts/test_verify_attestation.py` で分類を確かめます。
- 管理用スクリプトの `retry-checks` に `--include-failed` を足しました。証明の検証が `no_attestation` か `verification_failed` で `failed` になった配布物も待ちの状態に戻します。一時的な障害を本物の失敗と取り違えたときに使います。ハッシュ・リポジトリ ID・ワークフローの不一致は戻しません。

### 0.1.37 (2026-11-23)

- MalwareBazaar の照会の試行の数え方を、続けて失敗した回数に改めました。`attempts` は、`error` のときだけ 1 増え、`not_found` と `malicious` で 0 に戻ります。これまでは、結果を問わず照会のたびに増えていたため、7 日ごとの照会し直しが 5 回を超えた掲載中の版は、1 回の `error` で二度と照会されず、掲載から外れたまま管理者にも知らされませんでした。`error` が 5 回続いた配布物を持つ版には、新しい理由 `scan_retries_exhausted` (待つ相手は管理者) を付けて掲載を止め、管理者への通知に載せます。上限は `MAX_SCAN_ATTEMPTS` に 1 か所で定めました。
- 照会の例外 (通信の失敗・JSON でない応答・別のホストへのリダイレクト) で、定期処理の全体が止まらないようにしました。これまでは、例外が定期処理の入口まで届き、新しい版の検査・同期・検証のワークフローの起動・管理者への通知が止まっていました。例外はその配布物の `error` として記録し、次の配布物と後段へ進みます。429 は試行に数えず、予算の超過は投げ直す扱いを変えていません。
- 管理用スクリプトに `retry-scans <owner/repo> <tag>` と `retry-all-scans` を足しました。試行を使い切った照会だけを待ちの状態に戻します。`pending` に `scans_exhausted` の列を足し、掲載の期間の有無にかかわらず、試行切れの版を表示します。

### 0.1.36 (2026-11-23)

- 中身の検査が、エクスポート名を上限 (200,000 件) で打ち切ったバイナリを含むアーカイブを、判定不能 (`undetermined`) にして版を掲載しないようにしました。これまでは、上限より後ろの名前を読まないまま、そこに `VSTPluginMain` を置いたバイナリを `passed` にしていました。PE の名前の表、Mach-O のエクスポートのトライとシンボル表、ELF の動的シンボル表のいずれも、読み切れなかったことを `exportsIncomplete` として返し、理由は `export_names_incomplete` で診断に残します。Mach-O のトライは、2 つの辺が別の接頭辞で同じノードを指すと後から取り出した辺の名前を読まなかったため、この場合も判定不能にします。上限より前に VST 2 の名前があれば、これまでどおり `vst2_detected` です。上限の値は変えていません。

### 0.1.35 (2026-11-23)

- 中身の検査が、読めない項目を含むアーカイブを判定不能 (`undetermined`) にして、版を掲載しないようにしました。これまでは、制御文字・絶対パス・`..`・UTF-16 で 1,024 単位を超えるパスの項目と、シンボリックリンクの項目を、読まずに読み飛ばして `passed` にしていたため、そこに置いた VST 2 の dll・インストーラー・入れ子のアーカイブ・macOS のバンドルを検出できませんでした。同名の項目と、データを持つフォルダーの項目も判定不能にします。シンボリックリンクは、アーカイブの外を指すもの、バンドルの外に置かれるか別の場所に解決されるもの、名前がバンドル・入れ子のアーカイブ・インストーラーの拡張子のものを判定不能にします。framework を同梱する正規の macOS のバンドルのように、バンドルの中に置かれ同じバンドルの中を指すリンクは、これまでどおり判定します。拡張子で判定するすべての箇所で、名前の末尾の `.` と空白を除いてから比べます。シンボリックリンクの判定は、作成元の OS を問わず mode で行う 1 つの関数にそろえました。作者向けの `content_undetermined` の説明 (MCP の応答、登録のページの 7 言語の文、掲載の条件の英文) にも、読めない項目を加えました。

### 0.1.34 (2026-11-23)

- 検証の結果の受け口が、第三者の値の不一致で要求全体を 400 で拒まないようにしました。中身の検査の結果の形が合わないとき (BMP 外の文字を並べて UTF-16 で 1,024 単位を超えたパスなど) は、その配布物を `error` (`invalid_content`) にして試行を数えます。macOS の判定の結果は、10 件を超える Team ID を並べ替えて先頭の 10 件に切り詰め、形の違う Team ID を 1 件ずつ捨て、一覧の外の理由の `error` (理由が `null` を含む) を `check_error` にします。要求全体を 400 で拒むのは、配布物の ID・結果の値・重複・件数のようにワークフローが作る値が不正なときだけです。生成側のスクリプトも、パスの長さを UTF-16 の単位数で数え、Team ID を 10 件に切り詰め、壊れたシンボリックリンクの項目で `check-zip` が落ちずに `check_error` を返します。本家の `parseResults` と同じ考え方です。

### 0.1.33 (2026-11-23)

- トップページの横の欄「AI エージェントから使う」に、DAW のオーディオプラグインを作って公開したいときはサイトの URL を AI エージェントに読ませればよいことと、`/llms.txt` へのリンクを足しました (7 言語)。AI エージェント向けの案内 `/llms.txt` を置きました。本文は英語で固定し、外部データを含めません。VST の語は書かず、対応する形式は掲載ポリシーへのリンクで示します。本家の 0.3.7 と 0.3.8 と同じ趣旨の変更です。

### 0.1.32 (2026-11-23)

- MCP Registry への公開を、`deploy.yml` の job `publish-registry` で行うようにしました。この job は deploy の後に動き、GitHub Actions の OIDC で認証するため、版ごとのデバイスコードの入力が要りません。`server.json` と `package.json` の版が食い違うと公開を止めます。同じ版が登録済みなら公開を飛ばします。`mcp-publisher` は v1.8.9 に固定し、Sigstore のバンドルを検証してから使います。

### 0.1.31 (2026-11-23)

- 依存のパッケージを更新しました。実行時に使う `hono` を 4.13.19 にしました。開発用の `@biomejs/biome` を 2.6.8、`@cloudflare/vitest-plugin` を 1.8.4、`@cloudflare/workers-types` を 5.20261118.1、`msw` を 3.0.7、`vitest` を 5.1.1、`wrangler` を 4.164.0 にしました。CI の `actions/dependency-review-action` を 5.0.1 にしました。Dependabot が作った 3 件の更新を、まとめて取り込みました。

### 0.1.30 (2026-11-19)

- 審査の推奨 `plugin-name` (名前に単語としての `VST` を含めない) の照合に、審査する版の宣言ファイルの `name` を使うようにしました。これまでは掲載中の版の表示名を照合していたため、審査中の版で宣言の `name` に `VST` を入れても指摘が届かず、掲載中の版の名前に `VST` が残っていると、新しい版で外しても指摘が出続けていました。照合の対象はリポジトリ名と、審査する版の宣言の `name` です。あわせて、`submit_plugin` の check モードでも、既定のブランチの宣言の `name` を照合に入れるようにしました。これまではリポジトリ名だけを照合していたため、宣言の `name` に `VST` が入っていても、リリースの前に指摘が届きませんでした。

### 0.1.29 (2026-11-19)

- 表示名・カテゴリ・宣言の配布物を版ごとに扱い、掲載中の版の値を表示するようにしました。これまでは、掲載されていない新しい版 (確認待ちや条件を満たさない版) が宣言ファイルの `name` を変えると、掲載中の古い版の表示名が書き換わっていました。宣言の配布物 (`assets`) も同じで、新しい版の `pattern` で、掲載中の版の配布物の絞り込みが食い違うおそれがありました。配信プラグイン倉庫くん 0.3.5 の修正と同じ趣旨です。
- 表示名と宣言の配布物は、版ごとに保存している宣言 (`release_checks.config_json`) から読みます。各版の配布物の判定も、その版自身の宣言で行います。カテゴリは宣言ではなく中身の検査からの推定のため、マイグレーション `0009_category_per_release.sql` で `release_checks` に列を足して版ごとに保存します。判定を終えた既存の行には `plugins` の今のカテゴリを写し、今の表示を変えません。判定待ちの行には写しません。
- 掲載中の版が無い間 (停止・掲載の終了・検査中) は、最後に掲載していた版の値を表示します。一度も掲載していなければ、宣言の判定が `ok` か `missing` の版のうちいちばん新しい版の値を使います。検査を通っていない新しい版の名前を、公開のページに出さないためです。
- `plugins` の `display_name`・`declared_assets`・`category` は、以後は読みも書きもしません。管理コマンドの `set-category` は全版のカテゴリを書き、`show` は版ごとの表示名とカテゴリを表示します。

### 0.1.28 (2026-11-19)

- 無料のタグを付け分けました。有料の機能か外部の有料サービスを申告したものは「入手は無料」、それ以外は「無料」です。すべてを「入手は無料」にすると、無料のプラグインに留保の含みが付くためです。配信プラグイン倉庫くんと同じ扱いです。
- 作者向けの最重要の文に、有料の機能や外部の有料サービスは申告が要り、申告が無いと無料と表示されることを足しました。
- ヘッダーの副題を「無料で入手できるオーディオプラグインの倉庫」にしました。オープンソースの語を外し、配信プラグイン倉庫くんの副題と同じ組み立てにそろえました。オープンソースであることは、サイトの説明文と掲載の条件で示します。

### 0.1.27 (2026-11-19)

- 詳細ページで、本サービスが確かめたライセンスの SPDX 識別子を、SPDX のライセンスの本文へリンクしました。利用者が再配布の条件を本文で確かめられるようにするためです。配信プラグイン倉庫くんと同じ扱いです。
- 詳細ページに商用利用の 1 行を置きました。コードはライセンスの条件にしたがって商用利用できること (本サービスが確認) と、同梱素材の制限の作者の申告から組み立てます。外部の有料サービスがあるときは、その規約も確かめるよう添えます。
- ヘッダーの副題を「無料で入手できる、オープンソースのオーディオプラグインの倉庫」にし、注意の帯から無料の語を外しました。
- 一覧のカードと詳細ページの見出しの下に、掲載中のすべてのプラグインへ「入手は無料」のタグを付けます。素材の制限を申告したものには「素材に商用利用の制限あり」、それ以外には「商用利用可」を付け、2 つは同時に出しません。有料の機能を申告したものには「有料の機能あり」、外部の有料サービスを申告したものには「外部の有料サービスが必要」を付けます。両方なら両方を付けます。タグの見た目は、規格のタグも含めてすべて同じにしました。カードの区切りの点線と余白が、カードの中のタグにも当たっていた不具合を直しました。
- 作者向けの最重要の文の末尾に、商用利用を制限する同梱素材は `restrictedAssets` で申告すること、申告が無いと商用利用可と表示されることを足しました。
- 作者向けの最重要の文 (掲載するとファイルは誰でも無料で入手でき、コードはライセンスの条件にしたがって誰でも商用利用・再配布できること、ファイルの販売だけで収益を得たい場合や商用利用を制限したい場合は掲載の対象にならないこと) を、`/submit` と `/policy` の先頭の枠、MCP の説明の作者向けの部分と `submit_plugin` の説明の最初、確認のモードの結果の `important` に置きました。作者が意図しない形の商用利用を、掲載の後に取り消せないためです。以上は配信プラグイン倉庫くんの 0.3.2 と同じ内容です。

### 0.1.26 (2026-11-19)

- 宣言ファイル `.audio-soko-kun/config.json` に、作者の申告の任意の 4 項目を足しました。`paidFeatures` (支払いで解放する機能)・`paidServices` (利用者が別に契約する有料サービス)・`restrictedAssets` (同梱素材の利用の制限)・`supportUrl` (支援・購入のページ) です。利用者が費用と商用の利用の条件を判断でき、作者が有料の配布の扱いを分かるようにするためです。形の誤りでは掲載を止めず、その項目を申告なしとして扱います。申告は版ごとに持ち、掲載中の版の値を表示します。配信プラグイン倉庫くんの 0.3.0 と同じ仕様です。
- Web の詳細ページで、本サービスが確かめたライセンスと作者の申告を分けて表示します。申告の無い項目は「作者の申告なし」と表示します。一覧には申告のタグを付けます。
- MCP の `search_plugins` と `get_plugin` に、`license` (`{ spdx, openSource }`) と `declared` を足し、`paidServices` と `supportUrl` は `untrusted` に入れました。`search_plugins` に絞り込みの `excludePaid` と `excludeRestrictedAssets` を足しました。申告なしのものは除きません。MCP の説明に、入手は常に無料であること、ソースを公開しない有料の配布は掲載しないこと、申告は確かめていないことを書きました。
- `list_my_plugins` に、掲載を止めない注意 `notices` を足しました。掲載中の版に申告が無いときの `declarations_missing` と、申告の形の誤りを返します。`submit_plugin` の確認のモードも、申告の形の誤りを返します。
- レビューに推奨の項目 `pricing-declaration` を足しました。申告と README の記述の食い違いを指摘し、掲載は止めません。
- 掲載ポリシー・登録のページ・サービスの説明・通報のページ (7 言語) に、有料の配布の 3 つの型と扱い、申告の書き方、オーディオプラグインのライセンスの手引きを書きました。利用規約は変えていません。

### 0.1.25 (2026-11-18)

- `list_my_plugins` と `submit_plugin` の確認のモードで、レビューの指摘の説明文 (`explanation`) と根拠のファイルのパスと行 (`evidence`) を、指摘ごとの `untrusted` の枠に入れて返します。パスと行は 200 文字までに切り詰めます。どちらもリポジトリの内容に左右される文字列で、リポジトリに書き込める者が作者の AI へ文を届けられないようにするためです。
- 指摘に `judgedBy` (`rule` または `llm`) を足しました。項目の定義から決めるため、LLM が説明文をルールの文言で書き始めても、ルールの判定には見えません。これまでの「説明文が `Checked by rules` で始まる指摘はルールの判定」という案内を、この欄に置き換えました。配信プラグイン倉庫くんと形をそろえ、姉妹版で先に直しました。
- 作者向けのスキル `audio-plugin-dev` の説明を、この形に合わせました (1.0.2)。

### 0.1.24 (2026-11-18)

- MCP の `search_plugins`・`get_plugin`・`list_my_plugins` で、プラグインの表示名・配布物名・アーカイブの中の VST 2 のファイルの名前を `untrusted` の枠に入れて返します。表示名は `untrusted.name`、配布物名は配布物の各要素の `untrusted.name` です。これらは作者が書ける文字列で、悪意のある作者が利用者や作者の AI へ文を届けられないようにするためです。応答の形が変わり、これまでの `name` の欄は無くなりました。ダウンロードの URL は配布物を指すため、枠の外に置いたままです。配信プラグイン倉庫くんと形をそろえ、姉妹版で先に直しました。
- `admin pending` で、掲載中の版より前に公開された版を表示しないようにしました (前回の PR #37 で取り込み済み)。
- 作者向けのスキル `audio-plugin-dev` の `untrusted` の説明を、この形に合わせました (1.0.1)。

### 0.1.23 (2026-11-17)

- `submit_plugin` の確認のモードで、既定のブランチの名前に `/` を含むリポジトリ (`release/1.x` など) が内部エラーになる不具合を直しました。宣言ファイル・ファイルの一覧・文書を、ブランチの名前ではなく `HEAD` で読みます。GitHub の API のパスの検査は緩めていません。配信プラグイン倉庫くんの 0.2.21 と同じ修正です。

### 0.1.22 (2026-11-17)

- 作者向けのスキル `audio-plugin-dev` を、Claude Code のプラグイン `audio-soko-kun-plugin-dev` としてこのリポジトリに同梱しました。企画から掲載までの 7 段の手順と、そのままビルドして検証を通せるプロジェクトの雛形を含みます。第三者の作者が、掲載の条件と審査の基準を満たすプラグインを作れるようにするためです。
- MCP の説明と、プラグインを登録するページ (7 言語) に、スキルの入れ方を足しました。README の使い方と内容物にも記載しました。

### 0.1.21 (2026-11-17)

- 推奨の `agent-editor-config` を足しました。リポジトリのファイルの一覧に、エージェントとエディターの設定 (`CLAUDE.md`・`AGENTS.md`・`.claude/`・`.codex/`・`.cursor/`・`.windsurf/`・`.vscode/`・`.vs/`・`.idea/` など) があれば、当たった場所を返します。これらのファイルも審査の対象になり、意図しない指摘や管理者の確認待ちを招くためです。推奨のため掲載は止めず、意図して共有するものは対応不要です。審査の対象から外すことはしません。配信プラグイン倉庫くんと定義をそろえ、本家より先に入れました。

### 0.1.20 (2026-11-17)

- `submit_plugin` の確認のモードでも、README 以外の文書を新しい版の検査と同じ選び方で照合します。照合できなかったときも重大の指摘にします。作者が不変のリリースの公開の前に当たりを直せるようにするためです。配信プラグイン倉庫くんの 0.2.19 と同じ修正です。
- `list_my_plugins` の `checkAgainAfter` を、検査の上限の時刻から、次に確かめる時刻 (次の定期処理の区切りの 5 分後) に改めました。作者の AI が上限の時刻を完了の見込みと読み、重大の指摘で確認待ちになった後も待ち続けないようにするためです。配信プラグイン倉庫くんの 0.2.19 と同じ修正です。
- `list_my_plugins` と `submit_plugin` の確認のモードで、差分の規則の当たりのファイル名とレビューで読まなかったファイルのパスを `untrusted` の枠に入れ、200 文字までに切り詰めて返します。2 つのツールの説明に `untrusted` の扱いを書きました。リポジトリに書き込める者が、ファイル名で作者の AI へ文を届けられないようにするためです。配信プラグイン倉庫くんの 0.2.18 と同じ修正です。

### 0.1.19 (2026-11-16)

- 新しい版の検査で GitHub に渡す参照を、タグの名前から、同期で記録した版のコミット SHA に替えました。差分・宣言ファイル・ライセンス・レビューのファイルをそのコミットで読みます。コミット SHA はタグの完全な参照名 (`refs/tags/<タグ>`) で解決し、登録の時点のライセンスもそのコミットで判定します。タグと同じ名前のブランチで検査の対象を変えられないようにするためです。配信プラグイン倉庫くんの 0.2.17 と同じ修正です。

### 0.1.18 (2026-11-16)

- 画面の下部に、姉妹サービスの配信プラグイン倉庫くん (OBS Studio のプラグイン) へのリンクの 1 行を置きました。表示中の言語を引き継ぎます。配信プラグイン倉庫くんの下部にも、本サービスへの同じ形の 1 行があります。

### 0.1.17 (2026-11-16)

- 検索で、プラグインの表示名 (宣言ファイルの `name`) の語でも見つかるようにしました。これまでは所有者名、リポジトリ名、概要、概要の訳、分類だけを照合しており、リポジトリ名と異なる表示名で探しても見つかりませんでした。MCP の `search_plugins` とサイトの検索の両方に効きます。配信プラグイン倉庫くんの同じ修正を写しました。

### 0.1.16 (2026-11-15)

- `submit_plugin` の確認のモードの上限 (GitHub のアカウントごとに直近 24 時間で 5 回) で断るとき、次に使える時刻 `resumesAt` を返します。時刻は、直近 24 時間の利用を新しい順に並べた 5 番目の 24 時間後です。作者の AI が、待つ時間の分からないまま呼び直さないようにするためです。配信プラグイン倉庫くんの 0.2.14 を写しました。

### 0.1.15 (2026-11-15)

- 通信の API の検出で、拡張子とディレクトリの名前による絞り込みをやめ、`.git` を除くすべてのテキストファイルを探します。`#include` で取り込む別の拡張子や大文字の拡張子、`build` と `target` の配下に置いた通信の処理を見逃していたためです。JUCE を同梱した作者の誤検出を避けるため、JUCE の配置 (`modules/juce_core/`) のファイルだけを捨てます。UTF-8 として読めない文字を含む行も当てます。ツリーの全体を読むのを 1 回にまとめ、範囲を広げても探索の時間を延ばさないようにしました。

### 0.1.14 (2026-11-15)

- 古い版の宣言ファイルを後から判定し直すと、新しい版の宣言で決まった表示名・カテゴリ・配布物の宣言を古い版の値で上書きしていた不具合を直しました。より新しい版に判定済みの宣言があれば、プラグインの値を替えません。古い版の配布物の名前の型が新しい版のファイル名に合わないと、新しい版の配布物が案内から外れ、掲載が旧い版に移っていました。

### 0.1.13 (2026-11-15)

- 公式の MCP Registry への登録の定義 `server.json` を足しました。名前は `io.github.AllegroMoltoV/audio-plugin-soko-kun` で、エンドポイントは `https://audio-soko-kun.allegromoltov.jp/mcp` です。登録と更新の手順を [公式 MCP Registry への登録](docs/operations/mcp-registry.md) に記載しました。

### 0.1.12 (2026-11-15)

- 依存のパッケージを更新しました。実行時に使う `hono` を 4.13.18 に、開発用の `@cloudflare/vitest-plugin` を 1.8.0、`@cloudflare/workers-types` を 5.20261110.1、`msw` を 3.0.5、`wrangler` を 4.160.1 にしました。Dependabot が作った 2 件の更新を、現在の main に合わせて取り込みました。

### 0.1.11 (2026-11-15)

- 版やプラグインが管理者の確認待ちになったとき、管理者だけが見られる Discord のチャンネルへ、確認待ちの理由ごとに 1 回通知します。誤検出のたびに審査の規則を緩めず、管理者が気づいて承認できるようにするためです。通知は定期処理の最後に、2 つの検証のワークフローの起動の後で送ります。配信プラグイン倉庫くんの 0.2.13 の該当部分を写しました。
- 通知した理由を記録する表を、マイグレーション `0008_admin_notifications.sql` で足しました。秘密情報 `DISCORD_WEBHOOK_URL` が無い環境では通知しません。

### 0.1.10 (2026-11-15)

- 乗っ取りの兆候の差分の規則で、細工したパスや行による見逃しを塞ぎました。空白や非 ASCII を含むパスの見出しも必ずファイルの区切りとして扱い、ワークフローの変更を見出しの行で判定します。変更の塊の中では `+++` で始まる行も追加の行として照合します。バイナリの削除は `deleted file mode` の行だけで判定し、名前が ` and /dev/null` で終わるファイルの追加を削除と取り違えないようにしました。
- GitHub の呼び出しの `getRulesets` を、配信プラグイン倉庫くんと同じ実装にそろえました。挙動は変わりません。配信プラグイン倉庫くんの 0.2.13 の該当部分を写しました。

### 0.1.9 (2026-11-15)

- 掲載の後も、既定のブランチの README を 1 日 1 回、審査の基準 `no-security-bypass` と `no-terminal-paste` で照合します。新しい版のレビューはタグの時点の README を照合するため、掲載の後に足された案内を次の版まで検知できなかったためです。照合はダウンロード数の記録と同じ回に行い、記録と照合の 2 件の予算が残らないときは記録ごと次の起動へ回します。
- 最初の照合は基準の記録だけにします。基準に無い案内が現れたとき、README が新たに上限を超えたとき、照合に失敗したときは、管理者が確かめるまでプラグインのどの版も掲載しません。作者には `list_my_plugins` の理由 `readme_held` として返します。
- 管理コマンドの `pending` に、この確認待ちのプラグインと当たった行を表示し、`approve-readme` で解けるようにしました。マイグレーション `0007_readme_watch.sql` で、`plugins` に `readme_state`・`readme_hits`・`readme_held` の列を足しました。設計書・運用の文書・作者向けのページ (7 言語) を更新しました。配信プラグイン倉庫くんの 0.2.12 を写しました。

### 0.1.8 (2026-11-15)

- 審査の基準 `no-security-bypass` と `no-terminal-paste` で、README のほかに、リリースノートと README 以外の文書も照合します。リリースノートは同期・登録・ダウンロード数の記録で受け取る本文をその場で照合し、本文は保存しません。承認の後に本文を編集して案内を足した版は、承認を取り消して管理者の確認待ちに戻します。README 以外の文書は、検証のワークフローが通信の検出と同じ取り出しで照合します。照合の型は、Worker と GitHub Actions で共有するファイル `src/review/guidance-patterns.mjs` に移しました。照合の結果が期限までに届かなかった版は、2 つの項目を重大の指摘にします。配信プラグイン倉庫くんの 0.2.10 を写しました。
- `submit_plugin` の確認のモードで、リリースがまだ無いときも、リリースを要る条件を未判定として直し方とともに返します。あわせて、既定のブランチの `.audio-soko-kun/config.json` の形を確かめて返します。不変のリリースは公開の後に直せないため、作者が公開の前に問題に気づけるようにしました。
- `list_my_plugins` の再開の目安の時刻を、版の公開の時刻からの上限にしました。呼ぶたびに時刻が後ろへ動き、検査が延びたと誤って説明される問題を直しました。
- `repository-protection` の直し方に、1 人で開発する作者がブランチの ruleset の例外にリポジトリの管理者を「For pull requests only」で足す設定を書きました。`get_plugin` と `list_my_plugins` の説明に audio plugin を足しました。以上は配信プラグイン倉庫くんの 0.2.11 を写しました。
- 作者向けのページ (7 言語) に、確認のモードのサインイン、下書きのリリースに配布物を添付してから公開する手順、案内の型のルールが否定の文にも当たること、宣言ファイルの最小の例、カテゴリの決め方、CLAP の features をカテゴリに使わないことを書きました。README の導入の手順を LLM が判定するとしていたセキュリティのページの記述を、ルールで判定する実装に合わせて直しました。`/submit` の理由の一覧に `macos_lv2_not_guided` を足し、掲載ポリシーに macOS 向けの LV2 を案内しないことを書きました。

### 0.1.7 (2026-11-15)

- 宣言ファイル `.audio-soko-kun/config.json` の一部の項目だけを書いた正しい宣言が、照合の段階で不正と判定される不具合を直しました。保存した宣言を読み直すときに、書いていない項目を不正とみなしていました。
- 宣言ファイルの判定をやり直す管理コマンド `retry-declaration` を足しました。

### 0.1.6 (2026-11-15)

- レビューの README を、GitHub がリポジトリの画面に表示するものを GitHub の README の API で取得し、そのパスで照合するようにしました。`README.md` 以外の名前の README や、`.github` と `docs` に置いた README で、`no-security-bypass` と `no-terminal-paste` の照合を逃れられた欠陥を直しました。README の上限は 128 KB のままで、LLM には先頭の 32,768 文字だけを渡します。配信プラグイン倉庫くん 0.2.9 と同じ実装です。
- AI Gateway のログで配信プラグイン倉庫くんと消費を区別できるよう、Workers AI の呼び出しにサービス名 `audio-plugin-soko-kun` のメタデータを付けました。

### 0.1.5 (2026-11-15)

- README を最初に 128 KB まで読み、`no-security-bypass` と `no-terminal-paste` で全文を照合するようにしました。読めなかった README は、無い README と同じに扱わず、重大の指摘にします。LLM には README の先頭 32 KB だけを渡します。配信プラグイン倉庫くん 0.2.7 と 0.2.8 と同じ実装です。
- 規則で判定して判定できなかった項目の説明を、すべて「Checked by rules: 」で始め、LLM の指摘と見分けられるようにしました。
- macOS の判定の受け口で、試行を使い切った配布物にも、遅れて届いた判定の結果を受け入れるようにしました。確定した結果は書き換えません。

### 0.1.4 (2026-11-15)

- macOS 向けのバンドルの署名と公証の判定を始めました。新しいワークフロー `macos-verify.yaml` が macOS のランナーで配布物を判定し、`spctl --assess --type install` が `source=Notarized Developer ID` を返したバンドルだけを案内します。ステープルの有無は問いません。署名が無いもの、アドホックの署名だけのもの、Developer ID 以外の証明書で署名したものは案内しません。Developer ID の署名があるのに公証済みと判定されないものは、Apple への照会の失敗と区別できないため 3 回まで判定し直し、その後は管理者の確認を待ちます。
- macOS の LV2 のバンドルは、Gatekeeper が判定しないため案内しないことにしました。Linux のバイナリも持つ LV2 のバンドルは、Linux 向けとして案内します。
- `ditto` で展開する前に zip の項目を確かめ、絶対パス・`..`・バンドルの外を指すシンボリックリンクを含むアーカイブは展開しないようにしました。フレームワークの中を指すシンボリックリンクは許します。
- Worker に、`macos-verify.yaml` のトークンだけを受け付ける受け口 `/internal/macos-checks/pending` と `/internal/macos-checks/results` を加え、定期処理から `macos-verify.yaml` も起動するようにしました。版の macOS のバンドルの Team ID が食い違うときは、管理者の確認を待ちます。

### 0.1.3 (2026-11-15)

- 定期処理で、新しい版の検査を同期より先に行うようにしました。これまでは同期が先に外部呼び出しの予算を使い、同期を待つプラグインが 20 件ほどに増えると、新しい版の検査が毎回飛ばされていました。検査の間も同期 1 件の分を残し、検査が予算を超えても失敗しても同期は進みます。検査で GitHub が 5xx を返し続ける版は試行に数え、2 回で管理者の確認待ちにします。配信プラグイン倉庫くん 0.2.6 の変更に合わせたものです。
- 管理コマンドに `retry-checks` を加えました。証明の検証・中身の検査・macOS の判定が 3 回 `error` で終わった版と、レビューが 2 回失敗した版の検査を、原因を確かめたあとに待ちの状態へ戻せます。管理コマンド `pending` には、版の公開からの経過時間 `waiting_minutes` と、試行を使い切った配布物の件数 `checks_exhausted` を出します。

### 0.1.2 (2026-11-15)

- 新しい版のソースのコードから通信の API の使用を GitHub Actions で検出し、結果をレビューに事実として渡すようにしました。JUCE と Rust の通信の API も探します。ソースは実行もビルドもしません。通信の API があるのに README が外部への送信に一切触れていない版は、管理者の確認待ちにします。レビューは検出の結果を、版の公開から 6 時間まで待ちます。配信プラグイン倉庫くん 0.2.3 の変更に合わせたものです。
- 新しい版のタグのコミットが既定のブランチの履歴に無ければ、乗っ取りの兆候 `tag-not-on-default-branch` として管理者の確認待ちにするようにしました。比べるのはタグの名前ではなく、証明と結び付いた版のコミットです。初めて登録する版にも当てます。推奨の項目に、既定のブランチとリリースのタグを ruleset で守る `repository-protection` を足し、登録の方法のページに設定の仕方を書きました。配信プラグイン倉庫くん 0.2.4 の変更に合わせたものです。

### 0.1.1 (2026-11-15)

- 本番の Workers AI の呼び出しを、配信プラグイン倉庫くんと共有する AI Gateway に通し、その支出の上限で 2 つのサービスを合わせた費用を止めるようにしました。上限に達したときは、無料枠の不足と同じく、レビューを 1 時間後にやり直し、翻訳を次回に回します。

### 0.1.0 (2026-11-15)

- 設計文書と設計判断の記録を公開しました。
- 配信プラグイン倉庫くん 0.2.1 のコードをもとに、オーディオプラグイン向けの登録サービスを https://audio-soko-kun.allegromoltov.jp で公開しました。
- VST 3・CLAP・LV2・Audio Unit のバンドルを zip の中から検出する中身の検査と、宣言ファイル `.audio-soko-kun/` を加えました。
- 開発の実践のレビューを、ルールで判定する項目と LLM が判定する項目に分けました。差分が大きいだけでは確認待ちにせず、変更されたファイルの一覧から計算した事実で判断します。
- macOS の配布物は、署名と公証の判定を実装するまで案内しません。

---

<img src="https://raw.githubusercontent.com/AllegroMoltoV/a11v-dev/main/site/assets/logo-on-light.svg#gh-light-mode-only" alt="a11v lab" width="120"><img src="https://raw.githubusercontent.com/AllegroMoltoV/a11v-dev/main/site/assets/logo-on-dark.svg#gh-dark-mode-only" alt="a11v lab" width="120">

by [a11v lab](https://a11v.dev/audio-soko-kun).

a11v lab のロゴは、このリポジトリのライセンスの対象外です。 / The a11v lab logo is not covered by this repository's license.
