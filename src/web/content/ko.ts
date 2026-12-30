// 固定ページの韓国語版。英語版 (利用規約とプライバシーポリシーは日本語版) の参考訳。
import type { PageContent, PageKey } from '../content';
import { dependabotExample } from './en';

export const ko: Record<PageKey, PageContent> = {
  about: {
    title: '音のプラグイン倉庫くん이란?',
    sections: [
      {
        heading: '이 서비스에 대하여',
        paragraphs: [
          '音のプラグイン倉庫くん(Audio Plugin Soko-kun)은 오픈 소스 오디오 플러그인을 모은 독립적이고 개방된 레지스트리입니다. 플러그인 규격의 제정 주체나 DAW 개발사와 관계없는 비공식 서비스입니다.',
          { formats: '지원 규격' },
          '이 레지스트리는 배포 파일을 보관하지 않습니다. 공개된 GitHub 저장소의 정보를 기록하고, 작성자가 GitHub Releases에 공개한 zip 압축 파일로 안내합니다.',
          '이 플랫폼은 배포 파일을 보관하지 않으므로, 배포 파일은 GitHub에서 직접 다운로드해 주세요.',
          '여기에 게재한 배포 파일은 GitHub의 공개 릴리스에서 언제나 무료로 다운로드할 수 있습니다. 작성자에 따라서는 다른 곳에서 플러그인을 판매하거나 후원을 받기도 합니다. 플러그인 페이지에 표시하는 유료 기능, 유료 서비스, 동봉 소재의 이용 제한, 후원 페이지는 작성자의 신고이며, 이 플랫폼은 확인하지 않습니다. 게재할 수 있는 배포 방식은 게재 정책에서 설명합니다: {{ORIGIN}}/policy',
        ],
      },
      {
        heading: 'AI 에이전트에서 사용하기 (MCP)',
        paragraphs: [
          'MCP 클라이언트를 이 사이트의 엔드포인트 /mcp에 연결해 주세요. Claude Code에서는 다음을 실행해 주세요:',
          { code: 'claude mcp add --transport http audio-plugin-soko-kun {{ORIGIN}}/mcp' },
          'Codex에서는 다음을 실행해 주세요:',
          { code: 'codex mcp add audio-plugin-soko-kun --url {{ORIGIN}}/mcp' },
          '검색과 상세 조회는 GitHub 로그인 없이 사용할 수 있습니다. 저장소를 등록할 때는 MCP 클라이언트에서 GitHub로 로그인해 주세요. Claude Code에서는 /mcp를, Codex에서는 codex mcp login audio-plugin-soko-kun을 실행합니다. 이 플랫폼 자체가 GitHub 저장소에 대한 쓰기 권한을 얻는 일은 없습니다.',
          '예: "Windows에서 동작하는 피치 시프트 플러그인을 찾아 줘", "Apple Silicon Mac에서 쓸 수 있는 CLAP 리버브를 찾아 줘", "이 GitHub 저장소의 오디오 플러그인을 등록해 줘", "내 플러그인의 새 릴리스가 게재되었는지 확인해 줘"',
        ],
      },
      {
        heading: '개발 후원',
        paragraphs: [
          '音のプラグイン倉庫くん은 무료로 사용할 수 있습니다. 운영비와 개발을 후원하고 싶다면 GitHub Sponsors에서 개발자를 후원할 수 있습니다: https://github.com/sponsors/AllegroMoltoV',
          '후원은 선택 사항입니다. 후원 여부는 플러그인의 게재와 검사에 영향을 주지 않습니다.',
        ],
      },
    ],
  },
  policy: {
    title: '게재 정책',
    sections: [
      {
        heading: '게재 조건',
        paragraphs: [
          { important: true },
          '이 플랫폼은 GitHub 저장소의 관리자인 작성자가 등록하고 다음 조건을 모두 충족한 오픈 소스 오디오 플러그인을 게재합니다.',
          { formats: '지원 규격' },
          {
            list: [
              '저장소가 GitHub에 공개되어 있고, 보관(archive)되어 있지 않을 것.',
              '릴리스 태그 시점에 GitHub가 감지한 라이선스가 SPDX License List에서 OSI 승인 또는 FSF 자유 라이선스 인정을 받은 것일 것.',
              '릴리스가 불변 릴리스(immutable release)일 것. 공개하기 전에 저장소 설정에서 불변 릴리스를 켜 주세요.',
              '설치 프로그램을 포함한 릴리스의 모든 배포 파일에, 저장소의 릴리스 워크플로가 만든 빌드 출처 증명(build provenance)이 있을 것. actions/attest-build-provenance 등으로 증명을 만들어 주세요.',
              '플러그인을 zip 압축 파일로 배포할 것. 이 플랫폼은 VST 3, CLAP, LV2, Audio Unit 번들을 포함한 zip 압축 파일만 안내합니다. exe, msi, pkg 같은 설치 프로그램은 안내하지 않습니다.',
              '어떤 압축 파일에도 VST 2가 포함되지 않을 것. 릴리스의 압축 파일 중 하나라도 VST 2 번들이나 엔트리 포인트가 있으면, 이 플랫폼은 그 릴리스를 게재하지 않습니다.',
              'macOS용 번들이 Developer ID 인증서로 서명되고 Apple의 공증을 받았을 것. 이 판정을 통과하지 못한 macOS 번들이 들어 있는 압축 파일은 안내하지 않습니다. macOS용 LV2 번들은 Gatekeeper가 LV2 번들을 판정하지 않으므로 안내하지 않습니다.',
              '알려진 악성 코드 데이터베이스와의 대조를 포함해, 보안과 면책 페이지에 적힌 그 밖의 자동 검사를 릴리스가 통과할 것.',
            ],
          },
          '라이선스 판정은 GitHub가 저장소에 대해 감지한 라이선스를 바탕으로 합니다. 이 플랫폼은 샘플, 프리셋, 폰트 같은 동봉 소재의 라이선스를 보장하지 않습니다.',
          '플러그인을 판매하거나 결제를 받는 작성자도 있습니다. 게재할 수 있는지는 배포 파일의 배포 방식에 따라 다음과 같이 정해집니다.',
          {
            list: [
              'A. 같은 배포 파일을 GitHub에서 무료로 배포하고, 다른 곳에서도 판매하거나 후원을 받는 경우: 게재할 수 있습니다.',
              'B. 일부 기능을 결제로 잠금 해제하는 경우: 작성자가 .audio-soko-kun/config.json에서 paidFeatures를 신고하면 게재할 수 있습니다.',
              'C. 소스 코드를 공개하지 않고 유료 배포 파일만 배포하는 경우: 구매 전에 내용을 확인할 수 없으므로 게재하지 않습니다.',
            ],
          },
        ],
      },
      {
        heading: '게재의 의미',
        paragraphs: [
          '개발에 AI를 사용했는지 여부는 게재에 영향을 주지 않습니다. 모든 플러그인에 같은 조건을 적용하며, AI 사용의 신고도 요구하지 않습니다.',
          '이 플랫폼은 게재를 통해 안전성이나 품질을 인증하지 않으므로, 직접 확인한 뒤에 이용해 주세요.',
          '게재한 배포 파일은 GitHub의 공개 릴리스에서 언제나 무료로 다운로드할 수 있습니다. 플러그인 페이지에 표시하는 유료 기능, 유료 서비스, 동봉 소재의 이용 제한, 후원 페이지는 작성자가 .audio-soko-kun/config.json에서 신고한 것입니다. 이 플랫폼은 이러한 신고를 확인하지 않습니다.',
        ],
      },
      {
        heading: '오디오 플러그인의 라이선스',
        paragraphs: [
          '작성자가 라이선스를 고를 때 참고할 짧은 안내입니다. 법률 자문이 아니며, 이 플랫폼은 법적인 보증을 하지 않습니다.',
          {
            list: [
              'VST 3 SDK와 CLAP SDK는 MIT 라이선스로 제공되므로, 플러그인의 라이선스는 작성자가 자유롭게 고를 수 있습니다.',
              'JUCE는 AGPLv3 또는 상용 라이선스로 제공됩니다. 상용 라이선스 없이 JUCE로 만든 플러그인은 AGPLv3로 공개해야 합니다.',
              '임펄스 응답, HRTF 데이터, 모델, 샘플, 폰트, 이미지 같은 동봉 소재는 소재마다 출처와 라이선스를 README나 NOTICE에 적어 주세요.',
              '상업적 이용을 금지하는 등 이용 제한이 있는 소재를 동봉할 때는 .audio-soko-kun/config.json에서 restrictedAssets를 true로 신고해 주세요.',
            ],
          },
        ],
      },
    ],
  },
  submit: {
    title: '플러그인 등록하기',
    sections: [
      {
        heading: '등록할 수 있는 플러그인',
        paragraphs: [
          { important: true },
          '이미 만든 플러그인은 개발 스킬 없이 등록할 수 있습니다. Codex나 Claude Code를 연결하고 저장소 관리 권한이 있는 GitHub 계정으로 로그인하세요. 연결만으로 등록되지 않습니다. 공개 후 저장소 URL과 함께 등록을 요청하세요. 연결 안내 {{ORIGIN}}/about?lang=ko#mcp',
          '이 플랫폼은 GitHub 저장소의 관리자인 작성자가 등록한 오픈 소스 오디오 플러그인을 게재합니다.',
          { formats: '지원 규격' },
          '등록하기 전에 저장소와 최신 릴리스가 게재 조건을 충족하는지 확인해 주세요: {{ORIGIN}}/policy',
          '이 플랫폼은 플러그인의 규격, OS, 아키텍처, 카테고리를 zip 압축 파일 안의 번들로 판정합니다. 작성자가 입력할 필요는 없습니다.',
          '플러그인과 저장소 이름에 VST라는 단어를 넣지 마세요. VST 3 SDK는 제품 이름에 VST를 쓰는 것을 허용하지 않으며, 이 플랫폼의 리뷰도 그런 이름을 권장 사항으로 지적합니다.',
        ],
      },
      {
        heading: 'Claude Code로 플러그인 만들기',
        paragraphs: [
          'Claude Code로 플러그인을 만든다면, 오디오 플러그인을 개발하고 공개하기까지의 과정을 다루는 스킬을 설치할 수 있습니다.',
          '터미널에서 다음을 실행해 설치하세요:',
          {
            code: 'claude plugin marketplace add AllegroMoltoV/audio-plugin-soko-kun\nclaude plugin install audio-soko-kun-plugin-dev@audio-plugin-soko-kun',
          },
          '이 플러그인을 설치하면 Claude Code가 이 플랫폼의 MCP 서버에도 연결됩니다. 스킬은 이 플랫폼의 게재 조건과 심사 기준을 따릅니다: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/blob/main/docs/design/review-criteria.md',
        ],
      },
      {
        heading: '릴리스 전에 저장소 확인하기',
        paragraphs: [
          '릴리스를 공개하기 전에 AI 에이전트에게 submit_plugin의 확인 모드를 실행하게 해 주세요. 확인 모드는 최신 릴리스로 게재 조건을 판정하고, 기본 브랜치의 최신 커밋을 리뷰합니다. 확인 모드에서는 등록하지 않습니다. 확인 모드는 24시간에 5번까지 사용할 수 있습니다. 확인 모드도 GitHub 로그인이 필요합니다. 첫 릴리스 전에도 확인 모드는 릴리스가 있어야 판정할 수 있는 조건을 미판정으로 충족 방법과 함께 돌려주고, 기본 브랜치의 .audio-soko-kun/config.json 형식을 확인합니다. 게재하는 릴리스는 불변 릴리스여야 하며, 공개한 뒤에는 파일을 추가할 수 없습니다. 초안 릴리스에 모든 파일을 첨부한 뒤 공개해 주세요. 보안 기능을 끄게 하는 안내와 내려받은 것을 실행하게 하는 명령을 찾는 규칙은 그렇게 하지 말라고 안내하는 문장에도 해당합니다.',
          '확인만 하려면 “등록하지 말고 submit_plugin의 검사 모드로 확인해 줘”라고 요청하세요. GitHub Latest 공개 버전의 통과 결과는 초안에 적용되지 않습니다. 사전 검사에서는 통신 API를 조사하지 않습니다. 전송 여부가 불명확하다는 이유만으로 README를 수정할 필요는 없습니다. 전송한다면 내용과 목적지를 적으세요.',
          '리뷰는 GitHub에 공개된 심사 기준을 따릅니다: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/blob/main/docs/design/review-criteria.md',
          '공개 전 필수 사항. VST 3, CLAP, LV2, Audio Unit 중 하나의 번들을 ZIP에 직접 넣고 모든 압축 파일에서 VST 2를 제외하세요. 릴리스 워크플로에서 설치 파일을 포함한 모든 배포 파일의 빌드 출처를 증명하세요. macOS용 파일 안내에는 Developer ID 서명과 Apple 공증이 필요합니다. macOS용 LV2는 안내하지 않습니다. 배포 파일을 신고했다면 내용과 일치해야 합니다.',
          '권장 사항. 초안의 ZIP을 풀고 대상 OS와 아키텍처에서 플러그인을 불러오세요.',
          '공개 및 등록 후 압축 파일 내용, macOS 서명과 공증, 빌드 출처 증명, 알려진 악성 코드와 소스의 통신 API 등을 검사합니다.',
        ],
      },
      {
        heading: '등록 절차',
        paragraphs: [
          'MCP 클라이언트를 {{ORIGIN}}/mcp에 연결해 주세요. Claude Code에서는 다음을 실행해 주세요:',
          { code: 'claude mcp add --transport http audio-plugin-soko-kun {{ORIGIN}}/mcp' },
          'MCP 클라이언트에서 GitHub 계정으로 로그인해 주세요. Claude Code에서는 /mcp를 실행하고 audio-plugin-soko-kun을 선택해 주세요. Codex에서는 codex mcp add audio-plugin-soko-kun --url {{ORIGIN}}/mcp로 연결한 뒤 codex mcp login audio-plugin-soko-kun으로 로그인해 주세요. 이 플랫폼 자체가 GitHub 저장소에 대한 쓰기 권한을 얻는 일은 없습니다.',
          'AI 에이전트에게 저장소 등록을 부탁해 주세요. 예: "https://github.com/<owner>/<repository>의 오디오 플러그인을 등록해 줘"',
        ],
      },
      {
        heading: '등록한 뒤의 흐름',
        paragraphs: [
          '이 플랫폼은 플러그인을 검사 대기로 등록합니다. 릴리스가 검사를 통과하기 전까지 플러그인은 검색과 플러그인 페이지에 나타나지 않습니다.',
          '검사는 15분마다 진행되며, 보통 몇 시간 안에 끝납니다.',
          '등록한 플러그인은 GitHub Latest 버전을 자동으로 검사하고 통과한 버전만 게재합니다. 다시 등록할 필요가 없습니다. 처리 주기는 완료 기한이 아닙니다.',
          '공개 후 15분 이상 기다렸다가 태그를 알려 주고 “list_my_plugins로 이 태그의 게재 상태를 확인해 줘”라고 요청하세요. 구버전과 새 버전을 구별하세요. 검사 중이면 안내된 시각에 다시 확인하고 보류 중이면 사유와 조치 방법을 확인하세요.',
          '플러그인을 가져올 수 없다면 연결과 GitHub 관리 권한을 확인하세요. 태그만 없다면 GitHub Latest를 확인하세요. 초안과 시험판 등 Latest 이외의 버전은 자동 수집 대상이 아닙니다.',
          '나중에 다시 확인해도 Latest 태그가 없다면 신고 페이지의 개발자 연락처로 문의하세요. 저장소 URL, 태그, 공개 시각과 마지막 확인 시각을 알려 주시면 도움이 됩니다. {{ORIGIN}}/report?lang=ko',
          '관리자의 확인을 기다리는 릴리스도 있습니다. 그런 릴리스의 변경 내용을 설명하려면 이 플랫폼 저장소의 Issue에 적어 주세요: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/issues',
        ],
      },
      {
        heading: '등록이 거부되었을 때',
        paragraphs: [
          'AI 에이전트가 이유 코드와 고치는 방법을 표시하므로, 원인을 고친 뒤 다시 등록해 주세요.',
          {
            list: [
              'not_admin: 저장소의 관리 권한이 없습니다. 저장소 관리자에게 등록을 부탁해 주세요.',
              'private_repository, archived_repository: 저장소를 공개하거나 보관을 해제해 주세요.',
              'no_license: 오픈 소스 라이선스의 LICENSE 파일을 저장소 최상위에 두고 새 릴리스를 공개해 주세요.',
              'license_unrecognized: GitHub가 라이선스를 식별할 수 없습니다. LICENSE에는 표준 라이선스 본문만 두고, 그 밖의 고지는 NOTICE나 README로 옮긴 뒤 새 릴리스를 공개해 주세요.',
              'license_not_open: OSI 승인 또는 FSF 자유 라이선스 인정을 받은 라이선스로 바꾼 뒤 새 릴리스를 공개해 주세요.',
              'no_release, no_verifiable_asset: 플러그인 배포 파일을 첨부한 릴리스를 공개해 주세요(최대 30개).',
              'no_archive: 플러그인 번들을 zip 압축 파일로 만들어 릴리스에 첨부해 주세요.',
              'not_immutable: 저장소 설정에서 불변 릴리스를 켠 뒤 새 릴리스를 공개해 주세요.',
              'no_attestation: 릴리스 워크플로에 actions/attest-build-provenance를 추가해 설치 프로그램을 포함한 모든 배포 파일에 증명을 붙인 뒤 새 릴리스를 공개해 주세요.',
              'duplicate: 저장소가 이미 등록되어 있습니다. 검색에서 플러그인 페이지를 열어 주세요.',
              'name_reserved: 게재 중인 플러그인이 이름을 바꾸기 전에 이 저장소 이름을 사용했습니다. 게재된 플러그인이 사용한 적 없는 이름으로 저장소 이름을 바꿔 주세요.',
              'rate_limited: 등록은 24시간에 10번까지입니다. 시간을 두고 다시 등록해 주세요.',
              'invalid_url: 저장소 URL을 https://github.com/<owner>/<repository> 형식으로 지정해 주세요.',
              'not_found: 저장소를 찾을 수 없습니다. URL과 저장소가 공개되어 있는지 확인해 주세요.',
              'unsupported_tag: 릴리스 태그는 영문자, 숫자, ".", "-", "_"만 사용해 100자 이내로 해 주세요.',
              'github_unavailable: GitHub가 정상적으로 응답하지 않았습니다. 시간을 두고 다시 등록해 주세요.',
            ],
          },
        ],
      },
      {
        heading: '릴리스나 배포 파일이 게재되지 않을 때',
        paragraphs: [
          'list_my_plugins로 릴리스나 배포 파일이 게재되지 않은 이유를 확인할 수 있습니다. 작성자가 고쳐야 하는 주요 이유는 다음과 같습니다.',
          {
            list: [
              'vst2_detected: 압축 파일에 VST 2 번들이나 엔트리 포인트가 있습니다. 모든 압축 파일에서 VST 2를 빼고 새 릴리스를 공개해 주세요.',
              'no_plugin_detected, no_plugin_in_archive: 압축 파일에서 지원 규격의 플러그인 번들을 찾지 못했습니다. 빌드한 번들을 zip 압축 파일에 넣어 주세요. 소스 코드 압축 파일은 고칠 필요가 없습니다.',
              'content_undetermined: 설치 프로그램, 중첩된 압축 파일, 안전하지 않은 경로, 번들 밖으로 나가는 링크, 중복된 이름, 데이터를 가진 폴더 항목처럼 내용을 검사할 수 없는 항목이 압축 파일에 있습니다. 플러그인 번들을 zip 압축 파일에 직접 넣고 이러한 항목을 제거해 주세요.',
              'macos_not_signed, macos_adhoc, macos_not_developer_id, macos_not_notarized: macOS용 번들을 Developer ID 인증서로 서명하고 Apple의 공증을 받아 주세요.',
              'declaration_mismatch, not_declared: .audio-soko-kun/config.json의 선언과 검사한 압축 파일의 내용이 일치하지 않습니다. 선언을 고친 뒤 새 릴리스를 공개해 주세요.',
              'installer_not_guided: 설치 프로그램은 안내하지 않습니다. 이용자는 zip 압축 파일로 플러그인을 설치합니다.',
              'macos_lv2_not_guided: 압축 파일에 macOS용 LV2 번들만 들어 있습니다. macOS용 LV2는 안내하지 않습니다. Developer ID 인증서로 서명하고 공증을 받은 macOS용 VST 3, CLAP, Audio Unit 번들을 추가해 주세요.',
            ],
          },
        ],
      },
      {
        heading: '로고와 설명 이미지',
        paragraphs: [
          '작성자는 로고와 설명 이미지를 한 장씩 게재할 수 있습니다. 저장소의 .audio-soko-kun 폴더에 이미지를 넣어 주세요.',
          { code: '.audio-soko-kun/logo.png\n.audio-soko-kun/image.gif' },
          {
            list: [
              '로고: 파일 이름을 logo로 해 주세요. 크기는 256 KB 이내, 가로와 세로는 1,024 px 이내로 해 주세요.',
              '설명 이미지: 파일 이름을 image로 해 주세요. 크기는 1.5 MB 이내, 가로와 세로는 4,096 px 이내로 해 주세요. GIF는 애니메이션으로 재생됩니다.',
            ],
          },
          '이 플랫폼은 스크립트를 포함할 수 있는 SVG를 받지 않으므로, 확장자는 png, jpg, jpeg, gif, webp 중 하나로 해 주세요.',
          '이미지를 변경한 후 새 릴리스를 공개해 주세요. 해당 릴리스가 등록되면 이미지가 동기화됩니다.',
          '이 플랫폼은 조건에 맞지 않는 이미지를 게재하지 않으므로, 이미지가 표시되지 않으면 조건을 확인해 주세요.',
        ],
      },
      {
        heading: '.audio-soko-kun/config.json',
        paragraphs: [
          '작성자는 .audio-soko-kun/config.json에서 표시 이름과 카테고리, 압축 파일별 OS, 아키텍처, 규격을 선언할 수 있습니다. 이미지와 같은 .audio-soko-kun 폴더에 파일을 넣어 주세요.',
          {
            code: '{\n  "name": "Simple Pitch Shift",\n  "category": "effect",\n  "assets": [\n    {\n      "pattern": "simple-pitchshift-*-windows-x64.zip",\n      "os": "windows",\n      "arch": ["x86_64"],\n      "formats": ["vst3", "clap"]\n    }\n  ]\n}',
          },
          {
            list: [
              'name: 표시 이름입니다. 1~60자로 적어 주세요. 적지 않으면 저장소 이름을 표시합니다.',
              'category: instrument, effect, analyzer, midi, utility 중 하나입니다. 이 플랫폼은 번들에서 카테고리를 추정할 수 없을 때만 이 값을 사용합니다.',
              'assets: 압축 파일 선언을 20개까지 적을 수 있습니다. pattern은 압축 파일 이름과 대조하며, *는 임의의 문자열과 일치합니다. os는 windows, macos, linux 중 하나, arch는 x86_64, x86, arm64의 배열, formats는 vst3, clap, lv2, au의 배열입니다.',
            ],
          },
          '모든 항목은 선택 사항입니다. 이 플랫폼은 규격, OS, 아키텍처를 검사한 번들에서 결정하며, 선언은 대조와 안내할 압축 파일 선택에만 사용합니다.',
          'assets를 적으면 pattern과 일치하는 압축 파일만 안내합니다. 파일 내용이 올바르지 않은 릴리스, 어떤 압축 파일도 pattern과 일치하지 않는 릴리스, 검사한 압축 파일의 내용이 선언과 일치하지 않는 릴리스는 게재하지 않습니다.',
          '이 플랫폼은 새 릴리스 태그 시점의 파일을 읽으므로, 파일을 바꾼 뒤에는 새 릴리스를 공개해 주세요.',
          '가장 작은 올바른 파일은 표시 이름만 선언합니다.',
          { code: '{\n  "name": "Simple Pitch Shift"\n}' },
          '카테고리는 다음 순서로 정합니다. 먼저 검사한 번들에서 카테고리를 추정합니다. 단서는 Audio Unit 컴포넌트의 type(aumu, aufx, aumf, aumi)과 VST 3 번들의 moduleinfo.json에 있는 Sub Categories입니다. 단서가 여러 카테고리를 가리키면 instrument, midi, analyzer, effect 순으로 앞의 것을 씁니다. 추정할 수 없으면 이 파일의 category를 쓰고, 그것도 없으면 utility로 합니다. 추정한 카테고리가 선언한 카테고리보다 우선합니다.',
          '이 플랫폼은 플러그인 바이너리를 실행하지 않으므로 CLAP의 features를 카테고리에 쓰지 않습니다. clap-wrapper로 만든 VST 3처럼 moduleinfo.json이 없는 번들도 단서가 되지 않습니다. CLAP만으로 배포하는 플러그인은 이 파일에서 category를 선언해 주세요.',
          '작성자는 결제와 동봉 소재에 관한 선택 항목 4개도 신고할 수 있습니다.',
          {
            code: '{\n  "name": "Simple Pitch Shift",\n  "paidFeatures": false,\n  "paidServices": ["Example Cloud"],\n  "restrictedAssets": true,\n  "supportUrl": "https://example.booth.pm/items/1"\n}',
          },
          {
            list: [
              'paidFeatures: 작성자에게 결제하면 잠금 해제되는 기능이 있으면 true, 없으면 false입니다.',
              'paidServices: 이용자가 별도로 계약하는 유료 서비스 이름의 배열입니다. 이름은 5개까지, 각각 60자 이내로 적어 주세요. []는 유료 서비스가 없다는 신고입니다.',
              'restrictedAssets: 동봉 소재에 상업적 이용 금지 같은 제한이 있으면 true, 없으면 false입니다.',
              'supportUrl: 후원·구매 페이지입니다. 300자 이내의 https URL로, booth.pm, gumroad.com, itch.io, patreon.com, ko-fi.com과 그 하위 도메인의 URL, 또는 https://github.com/sponsors/<name>만 받습니다.',
            ],
          },
          '이 플랫폼은 이 항목들을 작성자의 신고로 플러그인 페이지에 표시하며, 내용을 확인하지 않습니다. 적지 않은 항목은 작성자의 신고 없음으로 표시합니다. 값의 형식이 잘못되어도 그 항목을 신고 없음으로 다룰 뿐, 게재는 멈추지 않습니다. 신고 없음으로 다룬 항목은 list_my_plugins로 확인할 수 있습니다.',
          'supportUrl과 판매 페이지, 후원 페이지, 소재의 라이선스 페이지 같은 외부 링크는 첫 릴리스부터 적어 주세요. 처음 게재된 버전 이후에 supportUrl이나 다른 외부 링크를 추가하면, 그 버전은 관리자의 확인을 기다립니다 (diff-external-link). 판매 페이지의 링크는 supportUrl에 적어 주세요.',
          '이용약관의 작성자 의무인 "허위 정보를 게재하지 않을 것"은 이러한 신고에도 적용됩니다: {{ORIGIN}}/terms',
        ],
      },
      {
        heading: '업데이트와 게재 철회',
        paragraphs: [
          '게재 내용을 업데이트하려면 GitHub에서 새 릴리스를 Latest로 공개해 주세요. 이 플랫폼은 새 릴리스를 자동으로 가져와 검사를 통과하면 게재합니다. 저장소 설명에서 개요도 업데이트합니다.',
          '업데이트 후 위의 안내에 따라 list_my_plugins로 해당 태그를 확인하세요.',
          '게재를 철회하려면 저장소를 비공개로 하거나 삭제해 주세요. 신고 페이지의 방법으로 철회를 요청할 수도 있습니다.',
        ],
      },
      {
        heading: '릴리스 보호하기',
        paragraphs: [
          '릴리스 태그는 기본 브랜치의 커밋에 붙여 주세요. 기본 브랜치에 없는 커밋을 가리키는 태그의 릴리스는 관리자의 확인을 기다립니다.',
          '아래 설정은 게재에 필수인 조건이 아닌 권장 사항입니다.',
          '기본 브랜치 룰셋에서 풀 리퀘스트(PR)를 필수로 지정하고 강제 푸시와 삭제를 차단하세요. 혼자 개발할 때는 필수 승인 수를 0으로 설정하고 우회 권한을 부여하지 않아도 자신의 PR을 병합할 수 있습니다. 공동 개발 시에는 승인을 요구하세요. 심사에서는 조직 규칙과 브랜치 이름으로 지정한 규칙을 포함해 적용되는 룰셋을 종합합니다. 승인 수와 기존 브랜치 보호 규칙은 제외합니다. 다른 사람이 내 계정으로 PR을 병합할 수도 있으므로 의심스러운 릴리스는 관리자가 확인합니다.',
          '취약점 알림과 수정 PR을 받으려면 Dependency graph, Dependabot alerts, Dependabot security updates를 켜세요. 긴급성을 개별적으로 판단하려면 Grouped security updates를 끄고 YAML에서도 보안 업데이트를 그룹화하지 마세요. 변경 사항과 CI 결과를 검토한 후 직접 병합하세요.',
          'Dependabot version updates로 일반 업데이트를 매주 하나의 PR로 묶어 검토 부담을 줄이세요. 다음 .github/dependabot.yml 예시는 GitHub Actions의 일반 업데이트에 대해 열린 PR을 하나로 제한합니다.',
          { code: dependabotExample },
          'https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference',
        ],
      },
      {
        id: 'rename',
        heading: '저장소 이름 변경과 이전',
        paragraphs: [
          '이 플랫폼은 GitHub의 저장소 ID로 저장소를 추적하므로, 저장소 이름을 바꿔도 따로 할 일은 없습니다. 게재는 15분 안에 새 이름으로 옮겨지고, 이전 이름으로 된 링크는 새 이름으로 전송됩니다.',
          '이전 이름으로 다른 저장소를 만들지 마세요. 이전 이름은 이 플랫폼이 이름을 바꾼 플러그인을 위해 남겨 두며, 그 이름으로는 다른 저장소를 등록하지 않습니다.',
          '저장소를 다른 계정이나 조직으로 이전하면, 게재 중인 릴리스는 그대로 게재하고 다음 릴리스는 관리자가 확인한 뒤 게재합니다.',
          '표시 이름을 바꾸려면 .audio-soko-kun/config.json의 name을 바꾸고 새 릴리스를 공개해 주세요.',
        ],
      },
    ],
  },
  security: {
    title: '보안과 면책',
    sections: [
      {
        heading: '자동 검사',
        paragraphs: [
          '이 플랫폼은 새 릴리스를 게재하기 전에 검사합니다. 검사를 통과한 릴리스만 게재합니다.',
          { formats: '검사하는 규격' },
          {
            list: [
              '증명 대조: 모든 배포 파일에 빌드 출처 증명(build provenance)이 있어야 합니다. GitHub Actions 워크플로가 증명의 서명을 검증합니다. 또한 증명이 저장소, 릴리스 태그, 태그의 커밋, 플러그인에 기록된 릴리스 워크플로와 일치하는지 확인합니다.',
              '불변 릴리스: 릴리스가 불변이어야 합니다. 불변 릴리스의 파일은 공개한 뒤에 바꿀 수 없습니다.',
              '압축 파일 내용 검사: GitHub Actions 워크플로가 각 zip 압축 파일을 내려받아, 안의 플러그인 번들을 실행하지 않고 읽습니다. 여기에 표시되는 규격, OS, 아키텍처는 이 검사의 결과입니다. 압축 파일 중 하나라도 VST 2가 포함된 릴리스와, 검사할 수 없는 압축 파일은 게재하지 않습니다.',
              'macOS 서명과 공증: macOS용 번들이 들어 있는 압축 파일은, 번들이 Developer ID 인증서로 서명되고 Apple의 공증을 받았음을 확인한 뒤에만 안내합니다.',
              '악성 코드 조회: GitHub가 공개하는 각 파일의 SHA-256을 알려진 악성 코드 샘플 데이터베이스인 MalwareBazaar에서 조회합니다. 게재 중인 파일도 정기적으로 다시 조회합니다.',
              '게재 중인 릴리스와의 차이: 게재 중인 릴리스에서 새 릴리스까지의 변경을 규칙으로 검사합니다. 규칙에 해당하는 릴리스는 관리자의 확인을 기다립니다.',
              '개발 실천 리뷰: 액션 고정, 릴리스 워크플로, README의 설치 절차처럼 저장소 파일로 결정되는 항목은 규칙으로 판정합니다. README에서 플러그인이 보내는 데이터를 설명하는 부분처럼 글을 읽어야 하는 항목만 카탈로그가 계산한 사실과 함께 LLM이 판정합니다. 보안 기능을 끄게 하는 안내와 내려받은 것을 실행하게 하는 명령은 README, 릴리스 노트, 저장소의 다른 문서에서 검사하며, 게재 후 릴리스 노트를 수정한 내용도 검사합니다. 게재 후에도 기본 브랜치의 README를 하루에 한 번 검사하며, 새로운 안내가 추가되면 관리자가 확인할 때까지 플러그인의 어떤 버전도 게재하지 않습니다. 소스 코드는 통신 API 호출과 이러한 안내를 문자열로 찾기 위해서만 읽습니다. 빌드하거나 실행하지 않습니다. 중대한 지적이 있는 릴리스는 관리자의 확인을 기다립니다.',
            ],
          },
          '리뷰 기준은 GitHub에 공개되어 있습니다: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/blob/main/docs/design/review-criteria.md',
          '검사를 통과하지 않은 릴리스는 표시하지 않습니다. 새 릴리스가 검사를 통과할 때까지는 이전에 게재한 릴리스를 계속 게재합니다.',
          '악성 코드로 보고된 파일이 있으면 플러그인의 게재를 중지합니다. 관리자가 릴리스를 중지할 수도 있습니다.',
          '중지한 릴리스는 공지 페이지 {{ORIGIN}}/notices에서 버전, 각 파일의 SHA-256, 이 플랫폼에 게재했던 기간과 함께 알립니다. 플러그인 페이지에도 경고를 표시합니다.',
        ],
      },
      {
        heading: '검사의 한계',
        paragraphs: [
          '악성 코드 조회는 MalwareBazaar에 이미 알려진 위협만 검출할 수 있습니다. 새로운 악성 코드나 표적형 악성 코드는 검출하지 못할 수 있으므로, 아무것도 검출되지 않아도 주의해서 이용해 주세요.',
          'Developer ID 서명과 공증은 macOS용 번들의 서명자와 Apple이 그 번들을 검사했다는 사실을 보여 줄 뿐입니다. 플러그인이 안전하다는 증거는 아닙니다.',
          '압축 파일 내용 검사는 번들의 구조와 내보내는 함수로 규격을 판정합니다. VST 3 인터페이스를 구현한 플러그인이 VST 3 SDK로 빌드되었는지는 구별할 수 없습니다.',
          'SHA-256은 기록 시점에 GitHub가 배포하던 파일을 나타냅니다. 다운로드한 파일의 SHA-256을 여기에 표시된 값과 비교해 주세요.',
        ],
      },
      {
        heading: '면책',
        paragraphs: [
          '이 플랫폼은 있는 그대로 제공되며 어떠한 보증도 하지 않으므로, 플러그인은 본인의 책임하에 설치해 주세요. 각 플러그인의 책임은 그 작성자에게 있습니다.',
        ],
      },
    ],
  },
  report: {
    title: '신고',
    sections: [
      {
        heading: '공개 신고',
        paragraphs: [
          '잘못된 정보나 게재 정책에 관한 문제는 GitHub 저장소의 Issues로 신고해 주세요: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/issues',
          '유료 기능, 유료 서비스, 소재 제한, 후원 페이지에 관한 작성자의 잘못된 신고도 같은 방법으로 신고해 주세요.',
        ],
      },
      {
        heading: '비공개 신고',
        paragraphs: [
          '악성 코드 의심이나 보안 문제는 GitHub의 Private vulnerability reporting으로 비공개 신고해 주세요: https://github.com/AllegroMoltoV/audio-plugin-soko-kun/security/advisories/new',
          '신고는 사람이 확인합니다. 신고만으로 게재를 중지하지는 않습니다. 명확한 위험이 확인되면 게재를 중지하며, 저장소가 갱신되어도 중지를 유지합니다.',
        ],
      },
      {
        heading: '연락처',
        paragraphs: ['그 밖의 문의는 아래 버튼으로 표시되는 개발자 연락처로 보내 주세요.', { contact: true }],
      },
    ],
  },
  terms: {
    title: '이용약관',
    sections: [
      {
        heading: '적용',
        paragraphs: [
          '제정일: 2026년 11월 15일',
          '이 약관은 音のプラグイン倉庫くん(이하 이 플랫폼)의 웹사이트와 MCP 엔드포인트를 이용하는 모든 사람에게 적용되므로, 이용자는 이 약관에 동의한 뒤 이용해 주세요.',
          '이 약관은 일본어판을 정본으로 하며, 다른 언어판은 참고용 번역입니다.',
        ],
      },
      {
        heading: '이 플랫폼이 제공하는 것',
        paragraphs: [
          '이 플랫폼은 오디오 플러그인의 정보를 GitHub에서 모아 게재하고, 작성자가 GitHub에 공개한 배포 파일로 안내합니다.',
          '이 플랫폼은 배포 파일을 보관하지 않으며 플러그인의 안전성, 품질, 동작을 보장하지 않으므로, 이용자는 각자의 책임으로 확인한 뒤 이용해 주세요.',
        ],
      },
      {
        heading: '등록하는 작성자가 지켜야 할 것',
        paragraphs: [
          '플러그인을 등록하는 작성자는 다음을 지켜 주세요.',
          {
            list: [
              '자신이 관리 권한을 가진 저장소만 등록할 것.',
              '허위 정보를 게재하지 않을 것.',
              '악성 코드나 이용자에게 해를 끼치는 프로그램을 배포하지 않을 것.',
              '제3자의 권리를 침해하지 않을 것.',
            ],
          },
        ],
      },
      {
        heading: '금지 행위',
        paragraphs: [
          '이용자는 다음 행위를 하지 말아 주세요.',
          {
            list: [
              '대량의 등록이나 요청으로 이 플랫폼의 운영을 방해하는 것.',
              '부정 접근이나 취약점을 악용하는 것.',
              '다른 이용자나 운영자를 방해하는 것.',
              '법령을 위반하는 것.',
            ],
          },
        ],
      },
      {
        heading: '게재의 중지와 삭제',
        paragraphs: [
          '운영자는 이 약관의 위반이나 이용자에 대한 위험을 확인한 경우, 사전 통지 없이 게재를 중지하거나 삭제할 수 있습니다.',
        ],
      },
      {
        heading: '면책',
        paragraphs: [
          '운영자는 이 플랫폼의 이용이나 플러그인의 설치로 발생한 손해에 대해, 운영자의 고의 또는 중대한 과실에 의한 경우를 제외하고 책임을 지지 않습니다.',
          '운영자는 예고 없이 이 플랫폼의 내용을 변경하거나 제공을 중단 또는 종료할 수 있습니다.',
        ],
      },
      {
        heading: '약관의 변경',
        paragraphs: [
          '운영자는 필요에 따라 이 약관을 변경하고, 변경 후의 약관과 효력 발생일을 이 페이지에 게재하므로, 이용자는 정기적으로 이 페이지를 확인해 주세요.',
        ],
      },
      {
        heading: '준거법과 관할',
        paragraphs: [
          '이 약관은 일본법에 준거합니다.',
          '이 약관이나 이 플랫폼에 관한 분쟁은 운영자의 주소지를 관할하는 지방법원을 제1심의 전속적 합의 관할 법원으로 합니다.',
        ],
      },
      {
        heading: '연락처',
        paragraphs: ['이 약관에 관한 문의는 아래 버튼으로 표시되는 개발자 연락처로 보내 주세요.', { contact: true }],
      },
    ],
  },
  privacy: {
    title: '개인정보처리방침',
    sections: [
      {
        heading: '개인정보처리방침',
        paragraphs: ['이 개인정보처리방침은 일본어판을 정본으로 하며, 다른 언어판은 참고용 번역입니다.'],
      },
      {
        heading: '저장하는 정보',
        paragraphs: [
          '플러그인 등록을 위해 로그인하면 이 플랫폼은 GitHub 사용자 ID와 로그인 이름, 저장소 권한 확인에 쓰는 GitHub 액세스 토큰과 그 갱신에 쓰는 리프레시 토큰을 저장합니다. 이 플랫폼은 토큰을 암호화하여 저장하며, 등록한 저장소의 권한 확인에만 사용합니다.',
          '이 플랫폼은 남용을 막기 위해 IP 주소를 단방향 해시로 바꾸어 짧은 기간 저장합니다. 카탈로그 열람에서는 선택한 언어를 기억하는 쿠키 외에는 사용하지 않습니다.',
          '“Google AI로 검색” 버튼으로 보낸 글은 이 플랫폼에 저장하지 않고 Google AI 모드로 전달하며, Google 개인정보처리방침이 적용됩니다.',
        ],
      },
      {
        heading: '이용자가 할 수 있는 일',
        paragraphs: [
          'GitHub 설정의 Applications에서 언제든지 접근을 취소할 수 있습니다. 데이터 삭제를 원하시면 신고 페이지의 방법으로 비공개 신고를 보내 주세요.',
        ],
      },
      {
        heading: '연락처',
        paragraphs: ['그 밖의 문의는 아래 버튼으로 표시되는 개발자 연락처로 보내 주세요.', { contact: true }],
      },
    ],
  },
};
