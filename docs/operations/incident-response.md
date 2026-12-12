# 侵害の対応

掲載中のプラグインの作者のアカウントが乗っ取られた疑いや、悪意のある版が掲載された疑いがあるときの手順です。本サービスは配布物を預からず、GitHub のリリースへ案内するだけです。そのため、本サービスにできるのは、案内を止めること、影響を受けた版と期間を知らせること、作者と GitHub へ連絡することです。配布物そのものは消せません。

対応の順序は、利用者への被害を広げないことを先にし、原因の調査を後にします。

## 対応の流れ

1. 版を止める: 疑いのある版を、調査の前に止めます。プラグイン全体を止める必要があれば、[管理コマンドと掲載停止](suspend.md) の `suspend` も行います。版を止める前に、乗っ取ったアカウントで書いた誘導の文言が概要に入っていたら、プラグイン全体も止めます。

   ```sh
   npm run admin -- suspend-release <owner/repo> <tag> "<告知の文>" --remote
   ```

   止めた版は、告知ページ `https://audio-soko-kun.a11v.dev/notices` と、そのプラグインの詳細ページと `get_plugin` の警告に表示されます。告知の文には、公開してよい範囲の内容だけを書きます。

   誘導の文言で止めたときは、作者がアカウントを取り戻して GitHub の description から文言を消した後に `resume` します。止めた版より新しい版が掲載されるまで、概要は description に追従しません。プラグイン全体を止めている間は、新しい版も掲載されません。そのため、`resume` の前に、概要を文言を除いた文に書き換え、その翻訳を消します。`<文言を除いた概要>` の文字の書き方は、[誤判定の解除](suspend.md#malwarebazaar-の誤判定で止まったプラグインの再開) の手順 5 の `<告知の文>` と同じです。

   ```sh
   npx wrangler d1 execute DB --remote --env production --command "UPDATE plugins SET summary = '<文言を除いた概要>' WHERE id = (SELECT id FROM plugins WHERE id = lower('<owner/repo>') OR lower(owner || '/' || repo) = lower('<owner/repo>') LIMIT 1); DELETE FROM plugin_translations WHERE plugin_id = (SELECT id FROM plugins WHERE id = lower('<owner/repo>') OR lower(owner || '/' || repo) = lower('<owner/repo>') LIMIT 1);"
   ```

2. 影響を確かめる: 止めた版の配布物の SHA-256 と掲載の期間を確認します。

   ```sh
   npm run admin -- show <owner/repo> --remote
   ```

   出力の `listing_periods` に、版ごとの配布物の名前・`digest`・掲載を始めた日時・終えた日時が出ます。これらの日時は、15 分ごとの定期処理が記録した時刻です。実際の掲載は、記録の始まりより前に始まっていることがあります。2 回の記録の間に掲載が始まって終わった版には、行がありません。そのため、行が無いことは、掲載していなかった証拠になりません。

   止めた版の配布物と SHA-256 は、その版の `assets` と `listing_periods` から読みます。コマンドは 1 行で実行します。`<owner/repo>` と `<tag>` は止めた版のものです。

   ```sh
   npx wrangler d1 execute DB --remote --env production --command "SELECT DISTINCT r.tag, r.published_at, a.name, a.digest FROM releases r JOIN plugins p ON p.id = r.plugin_id JOIN (SELECT release_id, name, digest FROM assets UNION SELECT github_release_id, asset_name, digest FROM listing_periods) a ON a.release_id = r.github_release_id WHERE (p.id = lower('<owner/repo>') OR lower(p.owner || '/' || p.repo) = lower('<owner/repo>')) AND r.tag = '<tag>';"
   ```

   告知に書く期間の始まりは、出力の `published_at` にある版の公開の日時にします。終わりは、版を止めた日時 (`release_suspensions` の `suspended_at`) にします。この期間に本サービスの案内からダウンロードした利用者が、影響を受けた可能性があります。

3. 作者へ連絡する: 作者のリポジトリの Security の Private vulnerability reporting、それが無ければ README などに書かれた連絡先へ、止めた版・理由・確認してほしいことを伝えます。アカウントの乗っ取りの疑いがある場合は、公開の Issue に書きません。

4. GitHub へ通報する: 悪意のある配布物が GitHub のリリースに残っている場合は、GitHub の Report abuse から、リポジトリの悪用として通報します。本サービスは配布物を消せないため、GitHub から直接ダウンロードする人を守るにはこの通報が必要です。

5. 告知を更新する: 調べてわかったことを告知の文に書き足します。影響を受けた版、期間、利用者にしてほしいことが該当します。

   ```sh
   npm run admin -- suspend-release <owner/repo> <tag> "<更新した告知の文>" --remote
   ```

6. 収束を判断する: 作者がアカウントを取り戻し、悪意のある版を取り下げ、新しい版を出したら、新しい版は通常の検査を通って掲載されます。止めた版の記録と告知は残します。止めた版がある間は概要を GitHub の説明に追従させず、新しい版が掲載されると追従を再開します。ただし、MalwareBazaar がマルウェアを検出した版があるプラグインは、新しい版を出しても停止のままです。

リポジトリの所有者が変わったことを同期で検出した場合、まだ掲載していない新しい版は自動で管理者の確認待ちになります。`npm run admin -- pending --remote` で確認待ちの版を確かめ、所有者の変更が正当と判断できるまで `approve-release` を実行しないでください。

## 利用者へ伝えること

告知の文には、次を含めます。告知の文の上限は 500 文字です。

- 影響を受けたプラグイン・版・配布物の SHA-256
- 影響を受けた可能性のある期間 (始まりは版の公開の日時)
- 利用者にしてほしいこと。該当の版のプラグインを DAW のプラグインのフォルダーから削除する、ウイルス対策ソフトでスキャンする、などです

推測で原因や被害の範囲を書きません。わかっていないことは、調査中と書きます。

## 記録

止めた版と告知は `release_suspensions` に、掲載した配布物と期間は `listing_periods` に残ります。どちらの表も、プラグインやリリースの削除と連鎖せず、行を削除しません。MalwareBazaar が掲載中の配布物を `malicious` と判定した版も、`reason` を `malicious` として `release_suspensions` に記録されます。表の定義は [データモデル](../design/data-model.md) に記載しています。
