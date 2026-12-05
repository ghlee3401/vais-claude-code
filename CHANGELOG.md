# Changelog

## [5.5.0] - 2026-12-03

### Added

받은 화면설계서로 만들기 — 기준 문서 (외부 스킬 묶음 흡수, MIT)

- `/vais 기획서 <파일>`: 🗺️ 화면 설계가 받은 화면설계서(PDF 등)를 `docs/specs/<이름>.md` 한 파일로 정리한다. 화면 목록, 화면별 요소·상태 4종·인터랙션·원문 문구, 원본 쪽 번호, 확인할 것('만들기 전에 꼭 확인' 7건 이하 + '나중에 확인', 번호는 문서 전체에서 `Q1`…). 원본에 없는 것은 채우지 않고 `미정의` 로 둔다 (`knowledge/ux-architect/spec-intake.md`)
- 만들기: 사용자가 기준 문서를 가리키면 계획에 `기준:` 줄이 생기고, 그 문서대로만 만든다. 원본 PDF 만 있으면 정리가 계획에 들어간다(파일은 동의 뒤에 쓴다). 가리키지 않았으면 알아서 쓰지 않고 `정할 것` 에서 묻는다
- QA: `기준:` 줄이 있으면 요소·문구·상태 4종·흐름을 기준 문서와 맞댄다. 결과는 기존 검수표와 같은 PASS·FAIL·미실행, 기획 미정이라 비운 것은 FAIL 로 세지 않는다 (`knowledge/qa/spec-check.md`)
- 프론트엔드 체크리스트 8절: 기준 문서의 `미정의` 다루기(상태는 임시 기본값 + `기획 미정 Q번호`, 요소·문구·화면은 만들지 않음), 디자인 변수 이름 그대로 쓰기, 눌러 보는 시안 규칙

원본에서 가져오지 않은 것: 디자인 도구 연동 단계, 단계를 잇는 지휘 명령어와 진행 파일, 건너뛸 수 없는 확인 지점, Python 로컬 서버.

## [5.4.1] - 2026-12-02

### Fixed

플로우 화면(`skills/flow/template/flow.html`) — 화면 코드 점검 규칙의 [상] 7건

- 휴대폰에서 아래 도구 모음과 상자 설명 말풍선이 화면 밖으로 잘리던 것. 좁은 화면에서는 도구 모음이 두 줄로, 말풍선은 화면 폭에 맞게
- 상자·갈래를 키보드로 고를 수 없던 것. Tab 으로 옮겨 가고 Enter·Space 로 고르며, 화면 밖 상자로 가면 그림이 따라 옮겨짐
- 그림 옮기기가 끌기로만 되던 것. Shift+방향키 추가, 「보는 법」에 키보드 안내
- 화면 크게 보기 창에 닫기 버튼·dialog 표시가 없던 것. 열면 포커스가 창 안에, 닫으면 원래 버튼으로
- −/+ 버튼에 이름(`aria-label`)이 없던 것
- 데이터(lanes·nodes·edges)가 빠지거나 어긋나면 빈 화면이 되던 것. 무엇이 문제인지 안내
- 「보는 법」이 열린 채 Esc 를 누르면 고른 길만 초기화되던 것. 이제 안내 창만 닫힘

## [5.4.0] - 2026-12-02

### Added

- **디자인 방향 잡기** (`knowledge/visual-designer/design-direction.md`) — 흔한 AI 디자인 5유형을 기준점으로, 색·글꼴·배치·원칙 계획을 세우고 비춰 고친 뒤 만든다. 화면 속 글 쓰는 법 포함
- **화면 코드 점검 규칙** (`knowledge/qa/ui-review-rules.md`) — 접근성·포커스·폼·움직임·글자 등 17절, 중요도 [상]·[중], 결과는 `파일:줄 — 문제`
- `/vais 만들어` 계획 한 화면에 `디자인 방향:` 줄(화면을 새로 만들 때만), 확인 단계에서 바뀐 화면 코드를 점검 규칙으로 검사

### Changed

- 🎨 디자인·🔍 QA·🖥️ 프론트엔드 역할 파일이 위 두 지식을 언제 쓰는지 안내. 프론트엔드 접근성 체크리스트는 전체 규칙을 가리킴

## [5.3.2] - 2026-12-02

### Changed

- 보고서·슬라이드 양식에서 브랜드 로고 이미지와 장식 이미지를 빼고 글자 로고(`○○` 자리에 과제·제품 이름)로. 문서형 기본 테마 이름은 `인디고`, 슬라이드 규칙 파일은 `deck.md`
- 흡수 규칙: 결과물(파일 이름·주석·문서·화면)에 원본의 브랜드명·제품명·출처를 남기지 않는다. 라이선스가 요구하는 표시만 `NOTICE`·`LICENSE`·`knowledge/SOURCES.md` 에
- 플러그인 설정의 작성자 이메일 제거

### Added

- 금지어 검사 테스트 — 저장소 파일에 브랜드명·원본 이름이 다시 들어오면 실패

## [5.3.1] - 2026-12-01

### Fixed

- **다른 서버에서 `SessionStart`·`PreToolUse` hook failed** — 훅 실행기 `hooks/run-node.sh` 가 PATH 를 보지 않고 정해진 8곳에서만 Node 를 찾아, Node 가 다른 곳(snap·`~/.local` 등)에 있는 서버에서 두 훅이 모두 실패했다. 이제 `VAIS_NODE` → PATH → nvm·fnm 최신 버전(이름순 첫 버전이 아니라) → 흔한 위치 순으로 찾고, Node 16 이상인지 확인한다
- Node 를 끝내 못 찾으면 매번 "hook failed" 대신, 세션 시작에 "안전망 꺼짐" 경고 한 줄만 낸다
- `/vais 점검` 이 훅 실행기가 Node 를 찾는지 보여 준다. 새 테스트 `tests/run-node.test.js`

## [5.3.0] - 2026-12-01

### Added

- **논의용 사용자 플로우** `/vais 플로우 <주제>` (`skills/flow/`) — 단계 띠·사람/시스템 줄·판단 갈래, 갈래를 누르면 그 길이 밝아지고, 상자를 누르면 설명·실제 화면, 「기본 경로」「변경점」「확인 필요」「용어 정리」「그린 범위」, 확대·이동·뒤로/앞으로. **JSON 목록만 쓰면 엔진이 배치·선·상호작용**을 만든다
- `lib/flow.js` + `vais.js flow check`(형식 검사 + Chrome 으로 배치 검사: 선이 상자·메모를 지나감, 상자 겹침) · `vais.js flow embed`(화면 캡처를 넣은 공유용 한 파일)
- 엔진 확인용 주소 옵션 `?preset=1` · `?branch=판단>도착` · `?chg=N` · `?pop=노드` · `?check=1`

### Changed

- `screenshot` 이 `파일?옵션` 주소를 받는다
- 화면 설계·서비스 기획 전문가, `diagram` 스킬 설명(정적 그림)과 역할을 나눔

## [5.2.0] - 2026-12-01

### Added

- **보고서 블루 테마** — 문서형 양식은 하나 그대로, `<html data-theme="blue">` 로 파랑·청록 색과 글자 로고
- **글쓰기 규칙** `skills/brief/writing-rules.md` (문서형·덱 공통) — 글이 세로로 쌓이지 않게(표 열 수·칸 너비·SVG 상자 폭·문단 길이), 군더더기 금지(안내문·빈 수식어·얼버무림·반복 표현 목록), 완성 후 캡처 확인
- 양식 부품: 대상 비교 막대(회색 + 우리만 강조, 좋은 방향 표기), 꺾은선 추이(결정 지점 점선), 근거 자료 상자, 체크리스트 상자

### Changed

- 양식 SVG 색을 hex 대신 테마를 따르는 클래스로. 한글 단어 중간 줄바꿈 방지(`keep-all`), 표 칸 최소 폭
- 문서형 규칙 파일을 `report.md` 로 (테마 2종·차트 규칙). 보고서 개요 확인 때 테마를 추천과 함께 묻는다

## [5.1.1] - 2026-12-01

### Removed

- 4.x 문서·기록 `docs/archive/v4/` (태그 `v4.4.0-final` 에 남아 있다), 4.x 기능용 `.env.example`, 4.x 이전 CHANGELOG 항목
- 쓰는 곳 없는 코드·설정: `package.json > claude-plugin`(Claude Code 가 읽지 않음)과 그 테스트, `vais.config.json` 의 `plugin`·`decisionsFile`, 화면 캡처 stub, 옛 테스트용 비밀값 예외 문자열, `.gitignore` 의 `.vais/`·Python 항목
- diagram 스킬이 가리키던 없는 예제 파일(`example-*.html`) 참조 12곳

### Fixed

- `NOTICE`: 지워진 Python 코드 대신 실제로 포함된 제3자 코드의 라이선스 표시

## [5.1.0] - 2026-12-01

### Changed

- **명령 키워드 한글 통일** — `brief` → `보고서`, `--deck` → `슬라이드`, `diagram` → `그림`, `doctor` → `점검`. 안내·예시·전문가 파일은 한글 키워드만 쓴다
- **별칭** — 키워드마다 같은 절차로 가는 말을 표로 둔다 (`저장` ← 커밋·commit·save, `되돌리기` ← 롤백·undo 등). "취소" 는 뜻이 갈려 넣지 않았다
- **판단 방법 명시** — 문장 뜻으로 판단(키워드는 힌트), 애매하면 설명, 키워드를 맨 앞에 두면 확실 (`skills/vais/SKILL.md`, README)

## [5.0.0] - 2026-12-01

> 전면 개편: 단계 강제 하네스 → **전문가 팀**. 4.x 는 승인 Gate·ID 사슬·문서 예산·장부·Stop 잠금 때문에 사용자가 일일이 확인해야 했고, 하네스를 쓰는 시간이 오히려 늘었다. 5.0 은 질문에 맞는 전문가가 설명·회의·만들기를 하고, 코드로 막는 것은 안전망 둘(위험 명령·비밀값)만 남긴다. 4.x 기록은 `docs/archive/v4/`, 롤백 태그 `v4.4.0-final`.

### Added

- **전문가 12명** — `team.json` + `agents/<id>.md` + `knowledge/<id>/`: 테크 리드(사회자)·서비스 기획·화면 설계·디자인·프론트엔드·백엔드·데이터·DB·인프라·배포·QA·테스트·보안·AI·LLM·기술 문서·보고. 모두 같은 `응답 모양`(설명·회의 라운드 1/2·만들기)
- **`/vais` 스킬 재작성** — 설명(서브에이전트 없이 전문가 관점으로 답함) · 회의(`meeting.md`: 독립 의견 → 충돌 시 2라운드 → 합의안·남은 이견·정할 것) · 만들기(`build.md`: 계획 한 화면 → 확인 1회 → 체크포인트 → 구현 → QA 확인) · 흡수(`absorb.md`: 추출/역설계, 라이선스 규칙, `knowledge/SOURCES.md`) · 저장 · 되돌리기 · 결정 기록(`docs/vais/decisions.md`)
- **안전망** — `lib/guard.js` + `hooks/guard.js`(PreToolUse): 되돌릴 수 없는 명령은 deny, 위험하지만 쓸 일이 있는 명령은 ask, 파일 속 비밀값은 deny(`.env` 허용). `VAIS_GUARD_OFF=1` · `guard.enabled=false`
- **체크포인트** — `lib/checkpoint.js`: 임시 index 로 작업 폴더 전체를 `refs/vais/checkpoints/` 에 저장. 브랜치·index 무변경, 되돌리기 전 자동 저장, 최근 50개
- **도구 모음** `scripts/vais.js` — team · route · checkpoint · screenshot · diagram export · secret-scan · doctor

### Removed

- v2 runtime 전체(`lib/workflow/v2` 41 모듈, `contracts/`, `schemas/`, 내부 CLI, UserPromptSubmit·PostToolUse·Stop 훅, `v2-specialist`), 회귀 장면 테스트, 의존성 ajv·gray-matter·js-yaml
- `ONBOARDING.md`, `docs/harness`·`docs/product`·`docs/work-items`·`docs/features` → `docs/archive/v4/` 로 이동

### Changed

- `diagram` 스킬: write scope·단계 연결 제거, 내보내기는 `vais.js diagram export`. `brief` 스킬: 기술 문서·보고 전문가 도구
- `vais.config.json`: `guard` · `decisionsFile` · `diagrams`. `workflowV2.mode=disabled` 는 4.x 설치본 호환용으로만 남김
- 응답 스타일: 단일 목소리 → 말하는 전문가를 표시

## 이전 기록

4.4.0 까지의 변경 기록은 태그 `v4.4.0-final` 의 `CHANGELOG.md` 에 있다.
