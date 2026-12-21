# 후니데브 앱 포트폴리오

공개 주소는 [apps.huny.dev](https://apps.huny.dev/)입니다. 한국어는 `/`, 영어는 `/en/`에서 제공합니다.

`apps.json`에 프로젝트 주소, 한국어·영어 소개와 캡처 경로를 보관합니다. 캡처 원본은 `site/assets/projects/`에 있습니다. Python 3에서 `python scripts/build.py`를 실행하면 배포할 파일이 `dist/`에 생성됩니다. `python -m http.server --directory dist`로 미리 볼 수 있습니다.

## 앱 검색

상단의 돋보기나 `/`, `Ctrl+K`, `⌘K`로 검색창을 엽니다. 검색어는 브라우저 안에서만 처리합니다. 앱 이름을 몰라도 “녹음에 소리가 없는 구간 찾기”처럼 입력할 수 있습니다.

새 앱도 제목, 도메인, 분야, 설명으로 바로 검색됩니다. 일상 표현이나 동의어는 `site/assets/search.js`의 `tasks`에, 여러 단어를 묶어 검색할 표현은 `phrases`에 추가합니다. `node scripts/search.test.cjs`로 한국어와 영어 검색 순위를 확인할 수 있습니다.

## 자동 갱신

GitHub Actions의 **Refresh app catalog**가 매일 한국 시간 04:23에 실행됩니다. Actions 탭에서 수동 실행도 가능합니다. 후보가 있으면 Chrome으로 공개 첫 화면을 열고, 러너에서 Qwen3-VL-2B가 캡처와 화면 문구를 함께 검토합니다. 선별된 앱의 실제 화면, 한국어·영어 설명을 커밋하면 Netlify가 배포합니다. 하루에 최대 네 주소를 검토합니다.

기본 탐색은 운영 중인 DNS 디렉터리(`sites.huny.dev`), 후니데브 포트폴리오와 공개 GitHub 저장소의 홈페이지 주소를 사용합니다. 전체 DNS를 기준으로 운영하려면 GitHub Actions 저장소 시크릿 `CF_DNS_READ_TOKEN`에 `huny.dev` 한 개 영역의 **DNS Read** 토큰을 등록하세요. 이 경우 페이지별로 Cloudflare의 A·AAAA·CNAME을 조회합니다. 모델은 후보가 있을 때만 시작하며 별도 모델 API 키가 필요하지 않습니다.

기존에 선별한 앱과 제외한 주소는 다시 추가하지 않습니다. 새 주소가 응답하지 않으면 이틀 뒤, 모델이 제외한 주소는 30일 뒤에 재검토합니다. 제외 목록에는 호스트명 해시를 저장합니다. 직접 추가하거나 설명을 고칠 때도 `apps.json`이 기준입니다.

매달 첫 점검과 DNS 소스가 바뀐 점검에서는 `reviewed.json`의 `inventory`에 점검일, 사용한 소스, 확인한 도메인 수를 기록합니다.
