# Tests in CI

- The template's `.github/scripts/check-archive.py` checks a release archive the way Audio Plugin Soko-kun scans it (`plugin-content`, `no-vst2`). The workflow runs it and the validators on the files that go into the archive.
