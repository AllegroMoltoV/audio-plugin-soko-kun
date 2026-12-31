---
name: audio-plugin-dev
description: The process of developing and publishing an audio plugin, from planning to a listing on Audio Plugin Soko-kun (音のプラグイン倉庫くん, https://audio-soko-kun.a11v.dev). Use when the user wants to plan, scaffold, implement, test, release, or publish a DAW plugin (effect, instrument, analyzer, MIDI, or utility), build VST 3 from CLAP with clap-wrapper, validate with pluginval and clap-validator in CI, test a plugin GUI without a display, release with build provenance attestations and immutable releases, or submit a plugin to Audio Plugin Soko-kun or fix a release it held or rejected.
---

# Developing and publishing an audio plugin

Audio Plugin Soko-kun (音のプラグイン倉庫くん) is a free catalog of open-source audio plugins that checks releases selected as GitHub Latest against its review criteria: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/blob/main/docs/design/review-criteria.md (in Japanese). `submit_plugin` in `check` mode ([references/audio-soko-kun.md](references/audio-soko-kun.md)) returns findings and guidance. This skill states when the criteria must hold.

## Tell the author this first

Before planning, tell the author the following and confirm that it matches their intent:

> When your plugin is listed on this platform, anyone can download its files from GitHub for free, and anyone can use and redistribute its code commercially under the conditions of its license. Income from sales is limited to selling or support outside this platform on that basis. If you want to earn only by selling the files, or to restrict commercial use, your plugin is not eligible for listing. If bundled assets restrict commercial use, declare restrictedAssets in .audio-soko-kun/config.json. If your plugin has paid features or needs paid services the user subscribes to separately, declare paidFeatures and paidServices in .audio-soko-kun/config.json. Undeclared items are marked as not declared.

## Rules for every stage

- Get the author's approval before every write outside the working tree. Read-only operations need none: `gh api` GET requests, `gh run list`, `gh release view`, `get_plugin`, `search_plugins`, `list_my_plugins`, and `submit_plugin` in `check` mode.
- The DAW and its plugin folders are shared with the author. Keep builds out of those folders.
- No commit in the public history contains private information, such as API keys, license keys of commercial software, local paths, or other people's identifiers.
- Move to the next stage only after the author agrees that the current one is done.

## Stages

| Stage | Reference |
| --- | --- |
| 1. Plan | [planning.md](references/planning.md) |
| 2. Set up from the project template | [project-setup.md](references/project-setup.md) |
| 3. Implement | [implementation.md](references/implementation.md) |
| 4. Add a GUI (optional) | [gui.md](references/gui.md) |
| 5. Test in CI | [ci-tests.md](references/ci-tests.md) |
| 6. Release | [release.md](references/release.md) |
| 7. List on Audio Plugin Soko-kun | [audio-soko-kun.md](references/audio-soko-kun.md) |

### 1. Plan

- The requirements are written from [templates/INIT.md](templates/INIT.md) and agreed with the author.
- The name and the repository name have no "VST" and are not names of well-known commercial plugins (`plugin-name`, `no-impersonation`). The plugin ID is final (`stable-plugin-id`).
- The license is open source and compatible with the dependencies (`open-source-license`, `license-compatibility`).
- Paid features, paid services, bundled assets, and support pages are decided (`pricing-declaration`).
- macOS is among the operating systems to list only if its bundles will be signed and notarized (`macos-signing`).
- Read the current listing guide linked from [references/audio-soko-kun.md](references/audio-soko-kun.md). Agree with the author on the plugin's official display name, logo, and a demonstration image, such as an animated GIF showing the plugin in action.
- External links such as `supportUrl`, and binary files such as the images in `.audio-soko-kun/`, samples, impulse responses, and presets, are in the first listed release. Adding or changing them later holds the next release for an administrator (`diff-external-link`, `diff-binary-added`).

### 2. Set up

- Use [templates/project/](templates/project/). The unmodified template must build and pass validation in Windows and Linux CI.
- Offer the optional Dependabot setup in the listing guide. Apply only with author approval.

### 3. Implement

- Processing on the audio thread is real-time safe (`realtime-safety`).
- If the plugin sends anything over the network, the beginning of the README states what and where (`user-data-handling`).
- No document or release note tells users to turn off a security feature or to run a downloaded script, even as a warning (`no-security-bypass`, `no-terminal-paste`).
- The README states the origin and license of each bundled asset, and `.audio-soko-kun/config.json` matches the README (`pricing-declaration`, `license-notices`).

### 4. Add a GUI

- The GUI opens and closes under the validators in CI on each operating system, and the author has checked it in a DAW.

### 5. Test in CI

- CI loads the built plugins into the validators on each operating system to list.
- Before the first release, the workflows and their scripts are final: least-privilege permissions, actions pinned to commit SHAs (`ci-hardening`), and the template's pinned versions updated to the newest releases. Later changes to them hold the next release for an administrator (`diff-workflow-changed`), and a release signed by a workflow with another file path fails `attestation`.

### 6. Release

- The listing uses the agreed display name and images. Reuse suitable assets from the README or elsewhere. If an agreed asset is unavailable, discuss alternatives with the author.
- Before tagging, the listing configuration and image files in the release commit meet the current listing guide.
- Before each release, run `submit_plugin` in `check` mode and show the author the results.
- Separate checks of GitHub Latest from the review of the default branch. Report failures, unchecked items, evidence and any missing inputs. Do not infer a tag or commit. The check does not scan network APIs. An unclear result without evidence of transmission alone requires no README edit. If the plugin sends data, follow stage 3.
- Before publishing, attach all files to the draft and check the contents of each zip. Recommend loading the extracted bundles on their target systems. The service inspects archives and verifies macOS signatures and notarization after publication.
- If completing the check requires waiting or retrying later, immediately ask the author to choose between:
  - Waiting for the check to complete or become available.
  - Proceeding with the release without the completed check.
- Explain any known waiting time and the risk of publishing without a completed check. Do not wait, schedule a retry, or proceed without the author's choice.
- The repository is public, the release is immutable, and every release file has a build provenance attestation from the workflow run for the release tag (`attestation`, `immutable-release`).
- The release archives are zip files that contain the plugin bundles and no VST 2 plugin (`distribution-format`, `plugin-content`, `no-vst2`), and the tag is on a commit of the default branch (`tag-not-on-default-branch`).
- The default branch accepts changes only through pull requests and cannot be force-pushed or deleted (`repository-protection`).

### 7. List on Audio Plugin Soko-kun

- Register the repository once. At least 15 minutes after publication, use `list_my_plugins` to verify that the requested tag is listed. Show the author all blockers, review findings and `notices`. While checking, follow `checkAgainAfter`.
- If the plugin is missing, verify GitHub sign-in and repository administrator access. If the plugin is present but the tag is missing, check GitHub Latest. An older listing says nothing about the new tag. For a missing Latest release, recheck later without registering again. Checks usually finish within a few hours. For persistent omissions, use the developer contact on https://audio-soko-kun.a11v.dev/report?lang=en .
- Images sync periodically after a release is listed. Missing images immediately after listing are expected and do not by themselves indicate a bug. Allow time for synchronization, then verify that the public listing shows the agreed display name and images. Report any remaining discrepancy to the author.
