# Changelog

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

## [4.4.0] - 2026-09-29

> `unattended-chain` U1 마찰 제거. po_report 구성원 관리 21시간의 transaction 실패 13건은 전부 하네스 자신이 만든 것이었다(인가 만료 4, 문서 형식 6, 범위·파일 2). 자동 진행(U3)은 사람이 없는 동안 이런 거부가 나면 멈추므로, 뜻이 같은데 형식·시각 때문에 나는 거부를 runtime 이 흡수한다. 장부 결정 LG-c98b7753 · 부채 LG-0775d07a.

### Added

- **인가 되살림** — `authorization-continuity.js` `resolveSessionAuthorization`: 만료된 인가라도 같은 세션이 같은 current·active Work item 을 같은 phase·write scope 로 다루면 `revive` 한다. write guard·drift·stop·agent-handoff hook 과 phase transaction 이 모두 이 경로로 읽는다. 읽기 명령도 Work item 이 있으면 `touch`. `AuthorizationStore.peek`·`revive`
- **ID 보정** — `phase-check.normalizeIdentifiers`: 하이픈 누락·밑줄·한두 자리·소문자 접두사 ID 를 `REQ-001` 형으로 고쳐 저장하고 `evidence/identifier-normalization.json` 과 CLI 출력 `corrections` 에 남긴다. 접미 글자·네 자리는 계속 finding. Review 가 Design 에 없는 TC 를 더하면 `warnings`(`schemas/check-result.schema.json` 선택 필드)로 통과, 누락만 finding. `describeRequiredSections` 가 phase 별 필수 절 이름과 규모별 안 한도를 hook 지시문에 보인다
- **셸 조각 판정** — `shell-policy.js` `segmentCommand`(따옴표 존중, `$( )`·백틱 본문을 조각으로, 백그라운드 `&`·서브셸·프로세스 치환·닫히지 않은 따옴표 거부)·`parseRedirections`(`>|`·heredoc 거부, `N>&M` 무시). `write-policy.authorizeCommand` 가 조각마다 판정하고 리다이렉션 대상은 write scope 나 scratchpad 안일 때만, scratchpad 의 `node <스크립트>` 는 인가가 있을 때 검사 명령으로 허용한다. `DESTRUCTIVE_COMMANDS`(`rm -r/-f`, `git push --force`, `--no-verify`, `sudo`, `eval`, `xargs`, `env`, `source` …)는 항상 거부. 리다이렉션·`cd`·스크립트 대상은 셸이 쓸 그 경로여야 한다: `~`·`$`·백틱·명령 치환·글롭·brace 가 든 대상과 인자 없는 `cd`·`cd -` 는 거부(`isLiteralPath`). ANSI-C `$'…'`·로케일 `$"…"` 따옴표는 파서 상태가 bash 와 어긋날 수 있어 통째로 거부하고, scratchpad `node` 스크립트는 플래그 없이 첫 인자일 때만 검사 명령이다(독립 QA 두 회차의 발견). ID 보정은 앞이 줄 처음·공백·문장 부호이고 뒤에 공백·줄 끝·문장 부호가 올 때만이라 백분율·범위·파일 이름·한글에 붙은 숫자는 그대로다. 읽기 명령 목록은 4.3.0 그대로(독립 QA 네 회차가 더한 필터마다 파일 쓰기·코드 실행 경로를 찾아내 전부 되돌림), 명령 단어는 역슬래시·따옴표·`$`·brace 없는 맨 식별자만(`BARE_COMMAND_WORD`), 목록 단어 뒤는 공백이나 끝. 검사 명령은 프로젝트 루트에서만 돌고(`checkDirectoryReason`) `--` 전달 인자와 코드를 읽는 플래그를 받지 않는다(`checkArgumentsReason`: npm 스크립트는 플래그 없음, eslint 는 경로만, `node --test` 는 `tests/` 아래 경로와 이름형 플래그만). 따옴표 밖의 역슬래시·brace 는 `segmentCommand` 가 명령 전체를 거부한다. 붙여 쓴 짧은 옵션(`-o…`)·긴 옵션 약어(`--out…`)·git `--ext…`·rg `--pre`/`--hostname-bin` 도 위험 플래그로, `time`/`timeout` 래퍼는 벗겨서 판정, `cd` 는 뒤 조각의 기준 경로를 옮긴다
- **문구·이름 유지** — `naming.normalizeSentence` 로 `/vais 기록`·`저장 확인:` 문장을 한 줄로 정규화해 토큰과 CLI 인자가 일치. `AuthorizationStore.rememberName`·`pendingName`(`authorizations.json` `names` 절): `/vais 이름: X` 가 `/vais 확인`·읽기 명령·`/vais` 없는 대화 뒤에도 살아 있고 Work item 이 생기면 지워진다. hook `requestSlugFor` 와 CLI `plan present` 가 이를 본다

### Changed

- CLAUDE 규칙 14(셸 조각 판정)·18(필수 절 지시)·19(형식 보정)·20(인가 휴지 시간), 10-1(이름 기억), README(셸 정책·인가·형식 보정 절), ONBOARDING, design.md §4 억지력 3행·§12 결함 13~19·§13 자동 진행·대응표, roadmap.md U1~U4 표
- 새 테스트 `tests/v2-unattended-chain.test.js`(TC-001~006), 회귀 장면 F 에 셸 조각·인가 되살림 장면

## [4.3.0] - 2026-09-18

> `harness-scope-sections`. 제품 정본을 "범위(제품 안의 기능 묶음)" 로 묶는다. 정본은 단계마다 파일 하나 그대로이고 그 안이 `## 범위: <이름>` 절로 나뉜다. 단계 작업의 회의록은 `docs/work-items/<범위>/<날짜>-<단계>/` 에 쌓인다. 사용자 지적: "로그인이라는 feature 단위로 다 뭉쳐 있어야 되는데 너무 산발적이다".

### Added

- **범위 절** — `contracts/chain-stages.json` 의 항목형 단계 8개(01·02·03·04·06·07·08·10)에 `scoped: true`. `parseStageDocument` 가 `## 범위: X` 아래 항목에 `scope` 를 붙이고 `validateStageDocument(…, { scope })` 가 절 밖 항목·절 없는 문서·다른 범위 항목의 추가/변경/삭제·01 절의 `문제:`/`목표:` 누락을 finding 으로 낸다. 커버리지는 범위별. `approveStage`·`reindex`·citation 이 chain-index 항목에 `scope` 를 남기고 `stage status` 가 접두별 `nextIds` 와 범위별 개수를 준다
- **범위 이름** — `/vais 범위: <kebab> …` (문장 안 `범위: X` 도 인식). 단계 kind 는 요청 문장에서 이름을 뽑지 않는다: 1단계는 사용자가 주고, 2단계부터는 가장 최근 단계 작업의 범위를 물려받는다(`inheritedScope`). CLI `plan present` 는 단계 kind 에서 `--slug` = 단계 이름(`requirements`…), `--feature` = 범위를 검사하고(`assertStageWorkItemNaming`), 같은 날 같은 단계가 다시 오면 id 에 `-2`·`-3` 을 붙인다
- **`/vais 정리: 범위 X` → `/vais 정리 확인`** — `lib/workflow/v2/migrate-scopes.js`. 제안은 옮길 회의록 폴더(옛 feature → 범위, id 유지)·감쌀 정본(01 은 `## 문제`/`## 목표` 첫 문장을 절 안 `문제:`/`목표:` 줄로)·바뀔 상태(work-items `primaryFeature`·chain-index `scope`·장부 `feature`) 수를 보이고, 확인 토큰이 있어야 `migrate commit` 이 실행된다. 활성·대기·paused 작업 / 다른 세션 lease / 저장 안 된 변경 / 정본과 chain-index 불일치면 거부, 중간 실패는 undo 목록으로 되돌린다(변경 0). 두 번째 실행은 "변경 없음"
- **인덱스·노트** — `docs/README.md` 열 "범위 · Feature", 제품 노트 "현재" 에 `## 범위별` 표(`| 범위 | 항목 | 구현됨 | stale |`)

### Changed

- 01 요구사항 정의서의 `documentSections` 는 `대상 사용자`·`제외` 두 개(제품 절, 범위 절 위에 한 번)이고 `문제`·`목표` 는 범위 절 첫머리 한 줄씩(`scopeLines`). 옛 정본은 `/vais 정리` 전까지 stage-document 검사가 그 명령을 안내하며 막는다
- prompt hook: 단계 kind 의 시작 지침이 범위·slug·폴더를 말하고(`stageStartGuidance`), Do 지침이 "절이 없으면 문서 끝에 만들고 그 안에만 쓴다 · 다른 범위는 한 글자도 바꾸지 않는다 · 번호는 `nextIds`" 를 지시한다. 도움말 표에 `범위:`·`정리` 행
- 이 저장소의 `authorizationTtlMs` 를 2시간으로(큰 하네스 Do 의 만료 재발 방지). 다른 프로젝트 기본값 30분은 그대로
- 회귀 장면 A 가 `work-items/reading-log/<날짜>-<단계>/` 배치와 범위 물려받기를 검증하고, 단계 fixture 8개가 범위 절을 갖는다. 새 테스트 `tests/v2-scope-sections.test.js`(절 검사·라우터·CLI 이름 규칙·노트 표)·`tests/v2-migrate-scopes.test.js`(po_report 형태 fixture 이전·안전조건·되돌림)

## [4.2.1] - 2026-09-17

> `harness-guidance-limits`. runtime 이 거부하는 한도를 AI 가 미리 알고 첫 시도에 맞추게 한다. 사용자 지적: "한도가 있으면 만들 때 그 한도로 적으라고 해야지, 넘기고 다시 요청하면 토큰 낭비다".

### Changed

- **Report 한도** — `--outcome` 500 → 700자(논의 반영), `--limitation` 은 각 300자이며 넘기면 잘라내던 것을 거부로 바꿨다(`REPORT_LIMITS`, `assertReportInputs`). prompt hook 의 Report 지침이 두 숫자를 상수에서 끌어와 보인다
- **QA 출력 계약 안내** — `assignment` 결과에 `guidance`(규모별 judgment·decisions·behavior·evidence·risks·unverified 글자 수·개수·바이트 표, `describeHandoffLimits`). Review 지침이 그것을 Agent prompt 에 붙이고 읽기 전용이면 `files` 금지를 명시. `agents/v2-specialist.md` 에 첫 시도 규칙 3개(한도 80% 안, 계약 밖 키 금지, 바이트 한도)
- **Feature 이름** — `이름: <kebab> …` 뒤 문장은 slug 에 붙지 않는다(`harness-diagram-skill-plan` 재발 방지)
- CLAUDE 규칙 5·10-1·18, README Report 행, design.md 대응표 행. 테스트 `tests/v2-guidance-limits.test.js` 가 지시문 숫자와 코드 상수를 대조

## [4.2.0] - 2026-09-17

> `harness-diagram-skill`. 그림 그리는 규칙을 플러그인에 넣는다. 사용자는 어느 대화에서든 같은 규칙으로 다이어그램을 얻고, 3단계 화면 정의서의 흐름도는 Mermaid 텍스트 대신 그림으로 확인한다.

### Added

- **`skills/diagram/`** — [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)(MIT, main@9874ad7)의 `skills/diagram-design/` 을 우리 사정에 맞게 고친 스냅샷. 유형 40종 → 개발 문서용 11종(흐름도·유저 저니·스윔레인·시퀀스·상태 기계·구조도·상위 구조·데이터 흐름·ER·타임라인·트리), 한국어 SKILL.md(24KB 이하), style-guide·semantic-patterns·템플릿 2. 브랜드 온보딩·가져오기(draw.io·Mermaid·Excalidraw)·Python 검증·Playwright 는 가져오지 않았다. 출처는 파일 머리와 `skills/diagram/LICENSE`
- **`/vais diagram <요청>`** — 라우터 명령 하나. 상태 머신은 건드리지 않고 그 턴의 write scope 에 `docs/diagrams/**`(`vais.config.json > diagrams.dir`)를 넣는다. `/vais` 없는 "그려줘" 는 저장하지 않고 안내한다
- **`diagram export --session … --file <html> [--svg] [--png]`** — `lib/workflow/v2/diagram.js`. SVG 는 HTML 의 첫 `<svg>` 를 꺼내 Google Fonts `@import` 를 넣은 독립 파일, PNG 는 기존 Chrome 캡처 재사용. 파일은 authorization 의 write scope 안이어야 한다
- **3단계 흐름 파일 렌더** — `contracts/chain-stages.json` stage-screens 에 `renderArtifacts: true`·`diagram: ["flowchart","journey"]`. `.html` 흐름 파일은 `do ready` 가 PNG 로 찍고 `.mmd` 는 그대로 통과. prompt hook 이 3단계 Design 에 "안마다 `02-design/options/N/flow.html` + `screens capture` PNG" 를, Do 에 "`.html` 권장·`.mmd` 허용" 을 지시
- `.gitignore` 에 `references/`(외부 원본 인박스). 테스트 `tests/v2-diagram.test.js`, 회귀 장면 A 에 html 흐름 파일 케이스(`S-002.html`)

## [4.1.0] - 2026-09-17

> `harness-doc-budget`. 단계 문서 byte 예산이 낮아 Design 이 반복해서 한도에 붙던 문제(실측 55개 중 8개가 95% 초과)를 풀고, 프로젝트가 예산을 조정할 수 있게 한다.

### Changed

- **문서 예산 상향** — 기본값을 약 1.4배(1024 배수)로 올려 H1~H8 실측 최대가 모두 새 한도의 75% 이하가 되게 했다. standard: plan 9,216 · design 14,336 · do 5,120 · review 9,216 · report 4,096; compact 8,192/12,288/4,096/7,168/4,096; extended 14,336/26,624/8,192/14,336/7,168; stage 단계 문서 3,072/8,192/4,096/6,144/4,096. 원칙(80자 이상 문장 복사 금지, extended 예외 승인)은 그대로. 기본값은 `lib/workflow/v2/config.js` 로 옮기고 `document-quality.js` 가 재수출한다
- **예산 초과 안내** — finding 이 사용자 말로 세 갈래를 말한다: ① 본문 줄이기 ② `--scale` 올리기(extended 는 frontmatter `budget_exception` 예외 승인) ③ `vais.config.json > documentBudgets.{규모}.{단계}` 올리기
- README "문서 예산" 절, CLAUDE 규칙 12, ONBOARDING 설정 표, `docs/harness/design.md` 대응표 행

### Added

- **`vais.config.json > documentBudgets`** — `{compact|standard|extended|stage}.{plan|design|do|review|report}` 를 칸 단위로 덮어쓴다(부분 허용, `_` 로 시작하는 키는 주석). 양의 정수가 아닌 칸은 무시하고 기본값을 쓰며, `/vais doctor` 의 새 검사 `document-budgets` 가 무시된 칸을 알린다

### Fixed

- `package-lock.json` 루트 버전이 3.0.1 로 남아 있던 것을 맞췄다
- `docs/harness/README.md` 상태 표를 현재 값으로 갱신 — 구현 "H1~H8 완료 (4.0.1)", 커널 "모듈 38 · hook 이벤트 5 · 스크립트 6 · CLI 1", 표 아래 세는 기준 한 줄. 버전은 4.0.1 유지 (`harness-readme-status-2`)
- `CLAUDE.md`·`ONBOARDING.md` 의 "35 모듈" → "38 모듈" 로 README 와 통일, README 세는 기준 줄의 "최상위 키" → "`hooks` 아래 키". 버전 4.0.1 유지 (`harness-docs-module-count`)

## [4.0.1] - 2026-09-17

> 로드맵 H8 `design-system-mcp`. 쓰이지 않던 디자인 시스템 MCP 를 삭제해 로드맵 H1~H8 을 닫는다.

### Removed

- **디자인 시스템 MCP** — `mcp/`(stdio runner), `.mcp.json`, `plugin.json` 의 `mcpServers`, `vendor/ui-ux-pro-max`(Python 검색 스크립트 + CSV 1.2MB), `design-system/`(브랜드 DESIGN.md 5종, Legacy 를 가리키던 INDEX). 근거: 세션마다 "Connection closed" 로 연결 실패, `lib/`·`hooks/`·`scripts/` 참조 0, Python3 의존성이 비개발자 설치를 무겁게 함, 5단계 디자인 시스템은 H4 이후 스크린샷 3안으로 동작. 되살림은 커밋 `66d0f6b` 에서 checkout
- README 의존성 표의 Python 행, CLAUDE 구조도·Do NOT 의 `vendor/` 줄, 역할 카드 `ui-designer.knowledge` 참조

### Changed

- `docs/harness/roadmap.md` H7·H8 완료, 로드맵 종료 표기. `docs/harness/design.md` 대응표 H8 행 → 삭제 (H8)

## [4.0.0] - 2026-09-16

> 로드맵 H7 `regression-and-docs`. 새 기능 없이 3.1~3.6 에서 들어온 것을 한 벌로 맞춘다: 사용자 루프 하나([3.1.0] 건강검진 → [3.2.0] 제품 사슬 → [3.3.0] 장부·노트 → [3.4.0] 화면 루프 → [3.5.0] 명령 → [3.6.0] 기능·버그 kind), 문서 양식 넷, 제품 노트 3면, 명령 표, kind 14. 이 상태가 4.0.0 이다.

### Fixed

- **저장이 실제 repo 에서 멈추던 결함** — `lib/workflow/v2/vcs.js` 가 `git add -A -- . :(exclude).vais/` 를 썼는데, `.gitignore` 에 `.vais/` 가 있으면 git 이 "무시된 경로" 안내와 종료 코드 1 을 내 커밋 전에 멈췄다(3.6.0 저장 때 발견). 이제 `git add -A -- .`(`.gitignore` 존중) 뒤 `git rm -r --cached --ignore-unmatch -- .vais` 로 무시 규칙이 없는 프로젝트에서도 `.vais/` 를 빼며, 실패하면 `SAVE_FAILED` 에 "스테이지 N개 됨 · 커밋 안 됨 · 원인" 을 사용자 말로 담고 재시도하지 않는다
- **`/vais commit` 별칭** — `commit`(단독) → 저장, `commit 확인`·`commit confirm[: 메시지]` → 저장 확인. `commit 기능 만들어` 같은 문장은 새 요청 그대로. 도움말 표·용어집에 표기
- **저장 제안 변경 목록 첫 줄의 앞 점 누락** — `git()` 이 출력을 trim 해 porcelain 첫 줄의 상태 열 공백이 사라졌다. `raw` 옵션과 정규식 파싱으로 `.claude-plugin/…` 이 그대로 보인다

### Changed

- **회귀 세트 정리** — `tests/regression/helpers.js` 로 임시 repo·fixture 복사·사슬 승인·권한·사용자 문장·QA 결과 준비 코드를 모으고, 장면 A~F + commands 파일 머리를 `장면 X — design.md §11 / 검증 / 렌더러` 로 통일. commands 회귀는 `.gitignore` 에 `.vais/` 가 있는 저장소(실제 repo 와 같은 조건)를 쓴다. `docs/harness/design.md` §11 에 장면 ↔ 파일 표
- **문서 셋** — README(4.0.0 상태, 사용 순서 다섯 줄, 저장 별칭·실패 안내), ONBOARDING(읽는 순서 6 묶음, 35 모듈, `ui.run`), CLAUDE(상태 줄, 규칙 10-1→10-6 순서, 구조도, Testing)
- `docs/harness/design.md` 대응표 잔여 행 최종화(완료·유지·보류 H8), `docs/harness/roadmap.md` H6 완료·H7 진행
- 단위 `tests/v2-commands.test.js` 에 H7 TC-002~004(`.gitignore` 저장소 커밋·`.vais/` 미포함·실패 reason, `commit` 별칭, 앞 점 보존)

## [3.6.0] - 2026-09-16

> 로드맵 H6 `feature-bug-kinds`. 기능 추가와 버그 수정이 승인된 제품 문서(ID 사슬) 위에서만 일어난다. Design 은 "무엇을 만드는지" 를 승인 ID 인용과 새 항목 선언으로만 적고, runtime 이 그 항목을 정본 문서에 붙이고 Report 때 `구현됨` 도장을 찍는다.

### Added

- **인용 규칙** `lib/workflow/v2/citation.js` — Design 의 `## 인용`(승인 ID 목록)·`## 신규`(`### API-003 ← S-001, F-003` + 표)를 `id-chain` 의 항목 파서로 읽어 사슬과 대조: 존재하지 않는 인용, 다음 빈 번호가 아닌 ID, 미승인 단계, 필수 항목 누락, 허용되지 않는 부모, 정본 예산 초과가 finding. `do ready` READY 때 `applyAdditions` 가 신규 항목을 `docs/product/0N-*.md` 끝에 붙이고 chain-index 에 `status: draft` 로 등록(같은 작업의 이전 draft 는 교체, 실패 시 스냅샷으로 롤백). `report finalize` 의 `markImplemented` 가 인용·신규 항목에 `implemented {workItem, at}` 을 찍고 draft 를 approved 로 바꾼다. 단계 재승인 때도 도장은 유지
- **feature · bug kind 양식** — `contracts/work-kinds.json`: feature `planTemplate one-line` / `designTemplate implementation`, bug `one-line` / `bugfix`(schema enum 확장). Plan 세 줄 `요청 확인·kind·관련 ID`. implementation Design 필수 절: 안 N·인용·신규·검수표·쓰기 범위·readiness/review·rollback. bugfix 는 `## 재현`(절차 + `재현 화면: <png>` — Work item 폴더 안 실제 PNG, `재현 불가` 는 거부)·`## 원인`·`## 수정안` 과 신규 TC 항목이 추가로 필수, 선택 `## 해소 부채`. Review 는 인용·신규 TC 집합과 정확히 같아야 하고 bugfix 는 `## 재현 재실행` 절 필수
- **stale Gate** — feature/bug `design present` 는 stale 항목이 하나라도 있으면 `STAGE_STALE_BLOCK` 으로 쓰기 전에 거부
- **내장 검사 `implementation-document`** — Do·Review 에서 Design 인용·신규를 다시 검증하고 정본 예산을 미리 계산. 화면(S·W·V)을 인용한 feature 는 `screen-capture` 가 Review 증거로 자동 실행
- **앱 실행 어댑터** `lib/workflow/v2/app-runner.js` — `vais.config.json > ui.run {command: [argv], url, readyTimeoutMs}`(셸 없음). `withApp` 이 앱을 띄우고 URL 응답을 기다린 뒤 스크린샷을 찍고 프로세스 그룹을 종료. 시작 실패·시간 초과는 `APP_START_FAILED`. `do ready` 의 screen-capture 와 `screens capture --target <ui.run.url>` 이 사용
- **장부·노트** — bug Report 는 `버그 해결 — <제목>` milestone 과 `## 해소 부채` 불릿마다 `부채 해소: …` note 를 남김. 제품 노트 "현재" 표에 `구현됨` 열과 `approved · draft N` 상태
- 회귀 `tests/regression/scene-b-feature.test.js`(책 검색 기능), `scene-d-bug.test.js`(별점 저장 버그), 단위 `tests/v2-feature-bug.test.js` TC-001~011, fixture `tests/fixtures/static-server.js`

### Fixed

- **H5 잔여** — 문서·용어집·도움말의 "버전 6곳" 을 실제 검사 "버전 7면" 으로 통일; prompt hook 의 죽은 `ledger-add-invalid` 분기 삭제
- 문서 preflight 실패 메시지에 첫 finding 최대 3개를 함께 보여 evidence 파일을 열지 않아도 이유가 보인다

### Changed

- feature 트리거 `기능 추가`·`새 기능`·`feature`, bug 트리거에 `깨졌`·`오류가` 추가. `docs/harness/roadmap.md` H5 완료·H6 진행, `docs/harness/design.md` 대응표(인용 강제·앱 실행 완료), README kind 표, CLAUDE 10-6, ONBOARDING

## [3.5.0] - 2026-09-16

> 로드맵 H5 `commands`. 비개발자용 명령 다섯(상태·설명·저장·되돌리기·doctor)과 부속 셋(제안·기록·기록 보기). 상태를 바꾸는 명령은 사용자가 확인 문구를 직접 친 뒤에만 runtime 이 실행한다.

### Added

- **`/vais 상태`** — `lib/workflow/v2/briefing.js`(브리핑 문장·`statusSummary`)로 세션 시작·상태 줄·상태 명령이 한 출처를 씀. CLI `status` 에 `summary`
- **`/vais 설명 <ID·용어·파일>`** — `lib/workflow/v2/explain.js`: 항목 ID(부모·자식·만든 작업·승인일·stale), 용어(`contracts/glossary.json` 24개 + `schemas/glossary.schema.json`), 파일(정본 종류·상태·관련 작업). 모르면 후보만 제시. CLI `explain --target`
- **`/vais 저장` → `/vais 저장 확인`** — `lib/workflow/v2/vcs.js`: 버전 7면(manifest 5 + README 배지 + CHANGELOG 헤더) 동기화 검사, 변경 파일 요약, 메시지 제안(`Work-Item:`·`Generated-By:` trailer). 확인 토큰이 있을 때만 `git add -A`(`.vais/` 제외)·`git commit -F`. CLI `save propose`, `save commit`
- **`/vais 되돌리기 <작업 id·커밋>` → `/vais 되돌리기 확인: <대상>`** — 커밋·파일 목록(동결 Report 경고), 토큰 뒤 `git revert --no-edit`(실패 시 abort). CLI `revert propose`, `revert commit`
- **`/vais 제안`**, **`/vais 기록 <종류> <내용>`**(`source user`, 한글 종류 매핑), **`/vais 기록 보기 [종류]`** — CLI `propose`, `ledger add`(토큰 필수), `ledger list`
- **확인 토큰** — prompt hook 이 사용자 문장에서만 `authorization.confirmations[]` 를 발급(1회, 세션 한정). write-policy: 읽기 명령은 인가 없이, 쓰기 명령은 인가 + 토큰
- **doctor `git`** — 저장소 여부·미커밋 변경 수·원격 존재
- 회귀 `tests/regression/commands.test.js`(임시 git repo 에서 명령 표 전체), `tests/v2-commands.test.js` REQ-001~009·011

### Fixed

- **H4 잔여 3건** — Design 수정·material 개정 시 `chosenOption` 초기화; ui 트리거 `색` → `색상`·`색이`·`색을`·`색은`("검색" 오제안 제거); Report `--outcome` 500자 초과는 잘라 쓰지 않고 `REPORT_OUTCOME_TOO_LONG` 으로 거부

### Changed

- `docs/harness/roadmap.md` H4 완료·H5 진행, `docs/harness/design.md` 대응표(명령·설명·저장/되돌리기 완료), README 명령 표·두 단계 규칙, CLAUDE 16(커밋은 `/vais 저장` 흐름), ONBOARDING

## [3.4.0] - 2026-09-16

> 로드맵 H4 `ui-loop`. 화면을 고치는 작업을 "시안 고르기 → 적용 → 실제 화면 보고 확인/수정(최대 5회) → 기록" 루프로 만들고, 화면은 기계가 찍은 스크린샷으로만 보인다.

### Added

- **스크린샷 도구** `lib/workflow/v2/screen-capture.js` — 설치된 Chrome 헤드리스(`VAIS_CHROME` 또는 후보 경로)로 데스크톱 1280×800·모바일 390×844 PNG. 없으면 `CHROME_NOT_FOUND` 로 멈추고 설치를 안내. 테스트용 `VAIS_SCREEN_RENDERER=stub` 은 결과에 renderer 를 표기
- **ui kind 양식** — `contracts/work-kinds.json` ui: `planTemplate one-line`, `designTemplate options-screens`, `screenCheck true`, 트리거 확장. Design 의 `## 안 N` 마다 `사본:`·`데스크톱:`·`모바일:` 경로가 Work item 폴더 안에 실제로 있어야 Gate 통과(`optionScreenshotFindings`), `## 검수표` 필수
- **화면 확인 정지점** — `state-machine`: screenCheck kind 의 READY → `do/waiting-user`; 이벤트 `USER_OPTION_CHOSEN`(`/vais N번`, 선택 없이는 Design 승인 불가), `USER_SCREEN_CONFIRMED`(`/vais 확인` → Review), `USER_SCREEN_REVISED`(수정 문장 → Design 세부 수정 material=false → Do). 6번째 수정은 `screen-revision-limit` blocked. router·prompt hook 연결, 도움말 표 갱신
- **회차 화면·diff** — 내장 검사 `screen-capture`: `do ready` 가 `03-do/evidence/screens/round-N/{desktop,mobile}.png` 를 찍고 앱 파일을 `src/` 에 스냅샷, `git` HEAD 상태로 `round-0`(전)을 만든다. `lib/workflow/v2/diff-summary.js` 가 CSS 선언 비교(`선택자 속성: 이전 → 이후`)와 파일 변경을 `diff.md` 로 남김
- **검수 페이지** `lib/workflow/v2/review-page.js` — `review prepare` 가 `04-review/evidence/review.html`(승인 시안 | 전 | 후, 회차 diff, Design 검수표 ≤5)을 만들고 receipt 에 `reviewPage` 로 알림
- **CLI `screens capture --id --session --target --out`** — 프로젝트 안 파일 또는 http(s) URL 을 현재 phase 폴더 안에만 찍는다 (write-policy 공개 명령)
- **취향 장부** — 화면 수정 요청 원문 → `preference`, 안 선택 → `decision`, ui 최종 승인 → `preference "채택: 안 N"`. ui·와이어·시안·디자인 시스템 Design 지침에 제품 전체 preference 최근 5개 주입
- **W·V 산출물 렌더** — `contracts/chain-stages.json` `renderArtifacts: true`(와이어프레임·화면 시안); `stage-document` 검사가 html/svg 를 같은 폴더의 PNG 로 렌더하고 실패는 finding
- **doctor** `browser`(Chrome 경로) 검사; `statusline` 검사가 프로젝트 `.claude/settings.json`·`settings.local.json` 도 본다 (H3 잔여 결함)
- `vais.config.json > ui` 블록(appRoot·entry·url), `lib/workflow/v2/config.js loadUiConfig`
- **회귀 장면 C** `tests/regression/scene-c-ui-loop.test.js` — fixture mini-booking: 시안 2안 → `2번` → 승인 → 회차 1 전/후 → 수정 2회(diff·취향) → `확인` → review.html → QA → 최종 승인 → decisions.md 취향 3건. `tests/v2-ui-loop.test.js` REQ-001~010·012 (실제 Chrome 캡처 1건은 Chrome 없으면 skip)
- Tool adapter 자리 `screenshot-compare`(예약), work-item schema `screenRevisionCount`·`chosenOption`, review-evidence-prepare schema `reviewPage`

### Changed

- `docs/harness/roadmap.md` H3 완료·H4 진행, `docs/harness/design.md` 대응표(정지점·screen-capture·review-page·diff-summary·screenshot-compare 완료), CLAUDE 10-5, README UI 루프 절·Chrome 의존성, ONBOARDING
- 장면 A 는 `VAIS_SCREEN_RENDERER=stub` 로 W·V 렌더를 대체해 빠르게 돈다

## [3.3.0] - 2026-09-16

> 로드맵 H3 `product-note`. 결정·변경·승인을 장부에 자동 기록하고, 장부와 사슬 상태로 제품 노트·세션 브리핑·상태 줄을 기계가 만들며, 기록 없이는 턴을 끝낼 수 없게 Stop 을 잠근다. 모델은 부르지 않는다.

### Added

- **장부** `.vais/v2/ledger.jsonl` (append-only, `schemas/ledger-entry.schema.json`, `lib/workflow/v2/ledger.js`) — `WorkItemStore.apply/applySequence` 잠금 안에서 자동 기록: Plan·Design·최종 승인·작업 완료 → milestone, Design 정본 `## 결정` 불릿(단계 kind 는 `## 안 N`) → decision, 수정 요청·최종 거절 원문(비밀 정보 마스킹) → feedback, QA FAIL → debt, NOT_READY·차단·Report 실패 → risk, Report `--limitation` → debt. 기록에 실패하면 상태도 바뀌지 않는다
- **제품 노트 3면** `lib/workflow/v2/product-note.js` — Report finalize 마다 `docs/product/README.md`(현재: 10단계 상태·stale·승인일), `roadmap.md`(다음: 남은 단계·제안 3, `<!-- vais:user -->` 사이 보존), `decisions.md`(왜: 장부 kind 별) 재생성
- **제안 엔진** `lib/workflow/v2/proposal.js` — work-items·chain-index·장부만 읽어 다음 행동 ≤3 (대기 Gate 결정 → blocked 사유 → 이어가기 → stale 해소 → 미작성 다음 단계 → 열린 부채 → 새 제품). 근거가 없으면 줄인다
- **세션 브리핑** `hooks/session-start.js` (SessionStart) — `[feature · phase · status] 지난 세션: <마지막 사건> (<일시>). 열린 결정 n, 부채 n, stale n. 제안: ① … ② … ③ …`. 상태가 없으면 "시작 전", 깨진 장부 줄은 경고
- **상태 줄** `scripts/vais-statusline.js` — `VAIS · {feature} · {phase}/{status} · 다음: {행동}`. doctor 가 `~/.claude/settings.json > statusLine` 설치를 안내
- **Stop 잠금** `hooks/workflow-v2-stop.js` (Stop) — 신호 A: 상태가 바뀌었는데 사건·장부가 없거나 장부 기록이 필요한 사건에 줄이 없음, 신호 B: authorization 밖이고 drift 기록에도 없는 파일 변경. 같은 턴에서 1회만 막고(`stop_hook_active`) 두 번째는 risk 로 기록 후 통과. `VAIS_HARNESS_OFF`·disabled 존중
- **doctor 검사 4종** — `hook-events`(SessionStart·UserPromptSubmit·PreToolUse·PostToolUse·Stop 등록), `ledger`(깨진 줄), `chain-stale`, `statusline`
- **Design 지침에 장부 주입** — 같은 feature 의 feedback·preference·debt 최근 5개를 prompt hook 이 Design 단계 지침에 붙인다
- **회귀 장면 E** `tests/regression/scene-e-session-resume.test.js` — Design 대기 중 세션 종료 → 새 세션 브리핑 → lease 재취득 → 종결 → 제품 노트·decisions.md 생성 → Stop 잠금. `tests/v2-product-note.test.js` REQ-001~010·012 단위 테스트
- `lib/io.js` `outputSessionContext`, `outputStopBlock`

### Fixed

- **H2 잔여 결함 3건** — 산출물 값이 `..`·절대경로로 artifactDir 를 벗어나면 거부; 부모 항목을 삭제한 채 재승인하면 자식이 `parentMissing` stale 로 표시되고 `stage confirm` 으로 풀 수 없음(재승인만); stage kind Design 의 `docs/product/` 밖 쓰기 범위 거부를 실제 transaction 경로로 테스트

### Changed

- `docs/harness/roadmap.md` H2 완료·H3 진행, `docs/harness/design.md` 대응표(장부·노트·제안·브리핑·상태 줄·Stop 완료, 회귀 A·E·F), README 제품 노트 절, CLAUDE/ONBOARDING hook 5종

## [3.2.0] - 2026-09-16

> 로드맵 H2 `chain-stages`. 제품 사슬 1~10 단계를 데이터로 정의하고 각 단계를 5단계 커널 위의 작업(kind)으로 돌린다. 관문은 묶지 않는다 (사용자 결정 2026-09-16).

### Added

- **단계·kind 카탈로그** `contracts/chain-stages.json`(10 단계: ID 접두·정본 파일·필수 항목·부모표·커버리지·산출물·owner·specialist·고르기/확인) 과 `contracts/work-kinds.json`(harness·feature·ui·bug + stage 10) — `schemas/chain-stage.schema.json`, `schemas/work-kinds.schema.json` 으로 ajv 검증, 로더 `lib/workflow/v2/chain-registry.js`
- **Work item `kind`** — `createInitialWorkItem` 과 schema 에 `kind`, 없는 기존 작업은 `harness` 로 읽음. `plan present --kind`. prompt hook 이 요청 문구의 트리거로 kind 를 제안하고 진입 잠금 상태를 알림
- **진입 잠금** — `stage-N` 작업은 `stage-(N-1)` 정본이 approved 이고 stale 이 없을 때만 생성 (`STAGE_ENTRY_LOCKED`, `STAGE_STALE_BLOCK`)
- **ID 사슬** `lib/workflow/v2/id-chain.js` — `### ID ← 부모` 문서 파서, 부모 필수·허용·존재 검사(오타 후보 제시), 필수 항목·문서 섹션·산출물 파일·커버리지·예산(1,024B + 항목당 1,536B) 검사, `.vais/v2/chain-index.json` 에 승인 항목 해시·parentHashes 기록, stale 계산, `stage confirm`(사용자가 `/vais 변경 없음 확인: F-003 ← REQ-002` 로 선언한 쌍만 허용), `stage status`, `stage reindex`
- **내장 검사 `stage-document`** — 단계 kind 의 `do ready`·Review 에서 transaction 안에서 실행. `report finalize` 가 정본을 approved 로 표시하고 index 를 갱신
- **kind 별 양식** — 단계 kind 는 one-line Plan(요청 확인·kind·단계)과 options Design(안 목록, 규모별 1/2/3)·예산 Plan 2,048B·Design 6,144B·Do 2,560B·Review 4,096B. 쓰기 범위는 kind 의 autoWriteScopes(`docs/product/**` 안)
- **handoff `files`** — specialist 가 쓴 파일 목록. assignment write scope 밖이거나 읽기 전용이면 거부
- **회귀 장면 A** `tests/regression/scene-a-first-product.test.js` — fixture 제품 문서 10종으로 1~10 단계를 CLI 로 완주, 건너뛰기·부모 오타·stale·reindex 포함. `tests/v2-chain-stages.test.js` REQ-001~013 단위 테스트
- `qaRepairCount` 상한이 kind 의 `repairLimit`(ui 5) 을 따름

### Changed

- `docs/harness/design.md` 대응표 상태(H1·H2 완료 표시), `docs/harness/roadmap.md` H1 완료·H2 진행, README 에 kind·제품 사슬 표

## [3.1.0] - 2026-09-15

> 하네스 재구성 1단계. Legacy 를 전부 걷어내고(롤백 태그 `v3.0.1-legacy`), 설계 정본 `docs/harness/` 를 확정한 뒤, 로드맵 H1 `harness-health` 로 하네스가 조용히 죽거나 엉뚱한 이름을 붙이거나 읽기까지 막던 결함을 고쳤다.

### Added

- **설계 정본** `docs/harness/{README,design,roadmap}.md` — 사슬 11단계, ID 사슬, 억지력, 루프·kind, 제품 노트, 명령, 바탕 셋, 역할 카드, 대응표, 사용 장면 6, 결함 12, 로드맵 H1~H8 (Work item `WI-2026-09-15-harness-design`, 독립 QA 2차 PASS)
- **비상 해제 스위치** `VAIS_HARNESS_OFF=1` — 모든 hook 이 즉시 통과하고 응답 첫 줄에 비활성 표시 (`lib/workflow/v2/config.js`)
- **doctor** — `scripts/vais-doctor.js`, `npm run doctor`, `/vais doctor`, CLI `doctor`: 설정 파싱·mode·알 수 없는 키·hook 등록 파일·Node 버전·버전 동기화·플러그인 캐시 버전·상태 파일·비상 스위치 점검과 고치는 법 (`lib/workflow/v2/doctor.js`)
- **회귀 세트 골격** `tests/regression/` + `npm run regression` — 장면 F(하네스 고장) 4경로
- **버전 도장** — 모든 phase transaction receipt 에 `runtime: {plugin, node, claudeCode}` (schema optional 필드)
- `/vais help` (`도움말`) 명령 표, `/vais 이름: <kebab-case>` 로 사용자가 Feature 이름 확정
- `tests/v2-harness-health.test.js` — REQ-001~012 단위 테스트

### Fixed

- **mode 오설정 시 무음 비활성** — `Enforce` 처럼 대소문자·공백만 다른 값은 정상 동작. 그 밖의 값과 읽기 실패는 **enforce 로 취급해 닫힘으로 실패**하고 매 프롬프트 첫 줄에 `⚠ VAIS 하네스 경고` 를 주입한다. hook 예외도 `{}` 대신 경고를 낸다 (`resolveMode`)
- **한글 요청의 해시 Feature 이름** — 영어 단어가 없으면 이름을 만들지 않고 사용자에게 묻는다. 사용자가 `/vais 이름: …` 으로 준 이름만 authorization 에 기록되고 CLI 는 그 값과 같을 때만 Work item 을 만든다 (`assertNewFeatureSlug`)
- **lease 60초 하드코딩·죽은 설정 키** — `leaseMs`, `authorizationTtlMs` 를 `vais.config.json` 에서 읽고 `managedPrefix` 키는 삭제 (doctor 가 알 수 없는 키를 보고)
- **읽기 명령·scratchpad 차단** — `git -C <path> status/diff/log/show/rev-parse/ls-files`, `node --version` 등 읽기 명령과 Claude scratchpad(`$TMPDIR/claude-*`) 쓰기는 authorization 없이 허용
- **router 의 평가용 승인 문장 8개** 제거 — 승인 뒤에 붙을 수 있는 문장은 "진행해" 계열뿐
- **Plan 수정 시 초안 경로** — hook 지침이 쓰기 범위 안의 `01-plan/draft.md` 를 가리킨다
- 설계 문서 손질: 요약에 "억지력", roadmap 절 표기, 대응표에 diff-summary 행, 닫힘 실패 규칙

### Removed

- **Legacy C-Suite**: `agents/{ceo,cpo,cto,cso,cbo,coo}/` 75 파일, `agents/_shared/` 9 파일, `skills/vais/legacy.md`·`phases/`·`utils/`, `templates/` 51 파일, `catalog.json`, `AGENTS.md`
- **Legacy runtime**: `lib/*.js` 17 모듈 + `lib/{advisor,control,evaluation,observability,quality,registry,ui}/`, `lib/core/{migration,state-machine}.js`, `lib/workflow/{profile-classifier,shadow-runner,workflow-compiler}.js`
- **Legacy hook·script**: `hooks/{session-start,design-mcp-trigger,ideation-guard,checkpoint-keyword,workflow-shadow}.js`, `hooks/events.json`, `scripts/` 37 파일 + `auditors/`·`evaluation/`·`skill_eval/`, `.hooks/pre-commit`, `.eslintrc.json`
- **Shadow 평가 체계**: `lib/evaluation/`, `scripts/evaluation/`, `scripts/build-{v2,legacy}-plugin-stage.js`, 관련 테스트 6종·fixture·`schemas/live-shadow-evidence`
- **Legacy contracts·schemas·tests**: `contracts/{agent-teams.md,workflow-contract.md,workflow-taxonomy.json}`, 비-v2 schema 7종, Legacy 테스트 39 파일 + `tests/integration/`·`_legacy-subdoc/`
- **docs/ 전부** (구 work-items·features·README). 새 설계 문서가 첫 문서가 된다
- **`.vais/` Legacy 상태 파일** (`status.json`, `agent-state.json`, `memory.json`, `event-log.jsonl`) 및 v2 runtime 상태 초기화
- check adapter `doc-validator`, `skill-validator` (스크립트 삭제에 따라) — 남은 check id 7종: `test, e2e, build, lint, plugin-validator, dependency-scan, secret-scan`

### Changed

- `package.json` — `agents` 등록을 `agents/` 디렉토리에서 `agents/v2-specialist.md` 단일 파일로 (Legacy 85개가 Agent 타입으로 노출되던 문제 해소). Legacy scripts·devDependencies(mui/react/emotion/sdk) 제거
- `hooks/hooks.json` — UserPromptSubmit · PreToolUse · PostToolUse 의 v2 hook 4종만 등록 (mode 검사 없이 무조건 실행되던 Legacy hook 11개 제거)
- `vais.config.json` — `version` · `plugin` · `workflowV2` 세 블록만 (v2 가 읽지 않던 키 19개 제거). `workflowV2` 는 `mode`, `leaseMs`, `authorizationTtlMs`, `statePath` 만 읽는다
- `output-styles/vais-default.md`, `skills/vais/SKILL.md` — v3 단일 목소리. `shadow` 분기와 Legacy 6단계 하단 리포트 제거. mode 가 `enforce` 가 아니면 `[VAIS · 하네스 비활성]` 을 첫 줄에 표시
- `scripts/vais-validate-plugin.js` — `lib/fs-utils` 의존 제거, Legacy 전용 검증(agent-teams·status v4·synthesizer) 제거, agents 재귀 탐색
- `CLAUDE.md`·`README.md`·`ONBOARDING.md` — 청소 후 구조와 새 하네스 원칙(루프 하나 · 코드로 강제 vs 데이터 · 단일 목소리 · 정직)으로 전면 재작성

## [3.0.1] - 2026-09-11

### Fixed

- **비동기 Agent 결과의 handoff 미기록 (Review 교착)** — 현재 Claude Code 빌드는 Agent 도구가 launch receipt 만 즉시 반환하고 specialist 결과를 task notification 으로 나중에 전달한다. 기존 PostToolUse hook 은 그 시점의 결과에 handoff 가 없어 거부했고, 이어지는 non-managed 알림 turn 이 세션 authorization 을 회수해 assignment 가 consumed 상태로 고정됐다 (재발급·재호출·재등록 모두 guard 차단). 수정: (1) hook 이 launch receipt 를 "열린 assignment" 로 인식하고 등록 절차를 안내 (`isDeferredAgentResult`), (2) enforce 모드 공개 명령에 `handoff` 추가 — `recordDeferredHandoff` 가 hook 과 동일한 envelope·schema·byte·verdict 검증 후 canonical evidence 를 기록하고 phase 폴더·`.vais/v2/drafts/` 의 임시 파일을 제거, (3) prompt hook 이 열린 assignment 가 있는 동안에는 non-managed turn 에서 authorization 을 회수하지 않고 등록 안내를 주입 (`openAssignmentContinuation`), (4) Do/Review 단계 안내에 deferred 결과 처리 절차 추가
- **runtime 자기 산출물의 drift 오분류** — Work item 자신의 `docs/work-items/{feature}/{id}/**` 아래 evidence·revisions·draft·handoff 파일이 `new-surface` drift 로 분류되어 Review 중인 Work item 을 Design 으로 되돌렸다. `filterExternalDrift` 가 canonical `main.md` 를 제외한 runtime 소유 경로를 drift 관측에서 제외 (prompt hook · drift hook 공통)
- **CLI `handoff` 계약 통일** — 기존 비공개 `handoff` 명령은 outputContract 검증과 evidence 기록 없이 registry 만 갱신했다. 이제 hook 경로와 동일한 검증·evidence 를 거친다

### Changed

- `README.md`·`ONBOARDING.md`·`CLAUDE.md` — v3 managed entry 사용법으로 전면 갱신 (단일 `/vais` 진입, 승인 문법, 5단계·Gate, 규모, 역할 카드, `docs/work-items` 구조, check 9종·hook 5종, `workflowV2` 설정, shadow rollback). Legacy 규칙은 shadow 모드 절로 격리
- `.claude-plugin/plugin.json`·`marketplace.json` 설명문을 v3 기준으로 갱신
- 회귀 테스트: deferred launch receipt 인식, deferred handoff 등록·임시 파일 제거·프로젝트 외부 파일 거부, non-managed turn 의 authorization 유지/회수 분기, runtime 소유 경로 drift 제외 (`tests/v2-automatic-handoff.test.js`, `tests/v2-managed-entry.test.js`, `tests/v2-workflow-kernel.test.js`)
- `tests/v2-fair-comparison.test.js` Legacy stage 테스트가 HEAD 대신 승인된 Legacy baseline(`skills/vais/legacy.md` 도입 커밋의 부모)에서 stage 를 만들도록 수정 — v3.0.0 커밋 이후 HEAD 에 v2 파일이 포함되어 항상 실패하던 문제 해소

## [3.0.0] - 2026-09-11

> Major: `/vais` 공개 진입 문법이 C-Level·phase 직접 호출에서 단일 managed entry 로 바뀐다. `vais.config.json > workflowV2.mode` 를 `shadow` 로 되돌리면 Legacy 흐름이 복원된다.

### Added

- **VAIS workflow v2 managed entry 및 5단계 상태 머신 enforce 전환** — 단일 `/vais` 진입, Plan→Design→Do→Review→Report 상태 머신, Plan/Design/최종 승인 Gate, 단일 active Work item + pending queue, lease 기반 authorization (`lib/workflow/v2/` 23 모듈, `scripts/vais-workflow-v2.js` CLI)
- **역할·쓰기 권한 계약** — `agents/v2-specialist.md` 단일 runtime specialist + `contracts/v2-role-cards.json` + 단계별 write scope, drift 검사, 구조화 handoff (`schemas/` 9종 JSON schema)
- **Hook 5종** — `workflow-v2-prompt` (UserPromptSubmit), `workflow-v2-write-guard` (PreToolUse Bash/Write/Edit/Agent), `workflow-v2-agent-handoff` + `workflow-v2-drift` (PostToolUse), `v2-project-context`
- **독립 QA + 실제 브라우저 증거** — readiness receipt 와 read-only independent QA 분리, Chrome 시나리오·스크린샷 결속, `scripts/checks/v2-secret-scan.js`
- **문서 lifecycle** — Work item / Feature / Master 인덱스 (`docs/README.md`, `docs/features/`), 승인 revision 보존, transient draft 차단, Report freeze
- **Legacy/v2 formal 비교 체계** — `scripts/evaluation/` 11종 (paired cohort, live shadow telemetry, trusted aggregator, mini-booking browser) + `tests/v2-*.test.js` 16종. Review Attempt 18 Opus 3×2 동일 조건 비교에서 Quality PASS, EFF-01~08 전부 PASS (사용자 turn 20%, 완료 시간 49.8%, authored bytes 81.1% 감소)

### Changed

- `skills/vais/SKILL.md` → v2 managed entry 로 교체. 기존 C-Suite 라우팅 지침은 `skills/vais/legacy.md` 로 보존 (`shadow`/`disabled` 모드에서 사용)
- `vais.config.json` 에 `workflowV2` 블록 추가, 정본 기본값 `mode: enforce`
- `output-styles/vais-default.md` — `enforce` 모드에서는 하단 리포트 대신 `[feature/work-item · phase · state]` 한 줄 표시
- `lib/io.js` — `outputBlock` 에 `hookEventName` 포함, `outputPreToolAllow(updatedInput)` 추가, `notebook_path` 파싱
- `ajv` 를 runtime dependency 로 이동 (schema 검증), `js-yaml` 4.3.2

## [2.2.1] - 2026-08-21

### Fixed

- **Phase 1 shadow F1~F6 remediation** — `requestSummary` 원문 영속 제거 (`[structural]` 비가역 요약), unsalted SHA-256 → 프로젝트별 HMAC keyed digest, PLUGIN_ROOT config 폴백 제거 (프로젝트 명시 opt-in 시만 shadow 활성), hook 무출력 보장 (`silenceHookOutput`), project root 탐색·rotation 설정 정합, payment-card Luhn 검증. post-fix 실제 요청 20건 재수집 전 Phase 1 미완료 (Decision Record #34~#37)

### Added

- **adaptive-workflow-kernel-v2 plan** — v2 리셋 plan 문서 (`docs/adaptive-workflow-kernel-v2/01-plan/`): Claude Code `patch` profile vertical slice, raw-derived digest 저장 금지, legacy 기본 + 명시적 opt-in

## [2.2.0] - 2026-08-21

> 버전 표기: 마켓플레이스에 설치된 v2.1.0 캐시(구 v2.0 라인)보다 높은 버전이어야 플러그인 업데이트가 반영되므로, v1.3.0 코드베이스에서 v2.2.0 으로 점프. 코드 계보는 v1.3.0 직계.

### Added

- **adaptive-workflow-kernel Phase 0** — `patch/feature/initiative` profile × `normal/high/regulated` assurance 계약 schema 3종 (TaskEnvelope/ExecutionPreview/AuditEvent) + 90건 classification corpus (held-out 50건 macro F1 1.0, unsafe miss 0) + clean-commit baseline (`9698816`)
- **adaptive-workflow-kernel Phase 1 shadow** — `lib/workflow/profile-classifier.js` + `shadow-runner.js` + `hooks/workflow-shadow.js` (silent UserPromptSubmit hook). 출력·legacy 실행·checkpoint 동작 불변, raw prompt 미저장 (redacted summary + hash), 오류 시 fail-open
- **평가 인프라** — `lib/evaluation/corpus.js` + `npm run workflow:evaluate` / `workflow:classify` + provenance·held-out 불변 계약

### Changed

- Phase 1 shadow 수집 대기 상태 — 실제 요청 20건 검토 및 live legacy E2E evidence 수집 전에는 Phase 2 adaptive enforce 미진입 (Decision Record #25, #32)

## [1.3.0] - 2026-08-05

### Added

- **phase별 compact config 뷰 (lean context)** — `lib/paths.js > buildPhaseContext/getPhaseContext` + `scripts/phase-context.js` CLI. phase 진입 시 전체 `vais.config.json` 대신 role×phase 필요 키만 추출 (`_` 주석 키 stripAnnotations 제거 포함, 약 80% 절감). 필수 키 누락·미지원 role/phase 시 전체 config 자동 fallback. 6 C-Level Context Load L1 전환
- **컨텍스트 측정 도구** — `lib/context-metrics.js` + `scripts/context-baseline.js` (`npm run context:baseline`). UTF-8 byte 기반 토큰 추정 + phase 실행 요약
- **계약 테스트** — `tests/phase-context.test.js` + `tests/lean-context-contract.test.js` (CEO 7차원 라우팅·QA 게이트·상호작용 불변식 golden contract)

### Changed

- **상호작용 계약 SKILL.md 일원화** — output-styles/phases에 중복 박제된 아웃로·AskUserQuestion·승인 후 자동 실행 규칙을 `skills/vais/SKILL.md` 정본으로 위임. 6 C-Level에 상호작용 불변식 3줄 추가 (AskUserQuestion 강제 / 승인 후 자동 실행 / phase 자동 연쇄 금지)
- **agentTeams.enabled 기본값 정합화** — config `true` → `false` (CLAUDE.md 규칙 18 문서 기본값과 일치). sequential/simulation 구분 문구 README·ONBOARDING 명확화
- **brief 디자인 규칙 강화** — indigo-report/deck 그라디언트·짙은 채움 블록 문서 전체 1곳 제한 + 체크리스트 항목 추가

## [1.2.0] - 2026-08-04 — v2.0 Rollback + Brief 이식

v2.0.0 전면 개편(조직 시뮬레이션 제거 + 3-phase 재작성)을 롤백하고 v1.1.0 (`1f055cc`) 기준으로 복원.
근거: v2.0 이 문서 의식(부피)과 함께 PRD·UI 설계·인프라 결정을 매 피처마다 심도 있게
다루게 하는 구조(깊이)까지 제거하여, 개발 산출물의 일관성이 무너짐. v2.0 이력은 git 히스토리에
보존 (`2651c7c`..`3baedb4`), 진단 문서는 `docs/260730_vais_code_review/` (해당 커밋 범위) 참조.

### Added

- **`skills/brief/`** — v2.0 에서 신설된 `/vais brief` 를 유일하게 존치·이식. 인디고 고정 양식
  임원/대외 보고 HTML 생성기 (문서형 기본 · `--deck` 16:9 슬라이드). `template/` (report.html /
  deck.html / deck-stage.js / image-slot.js / assets) + report.md / deck.md 규칙.
  개발 워크플로우와 독립 — `package.json > claude-plugin.skills` 에 등록, `/vais` 유틸리티
  표에 라우팅 추가

### Changed

- 버전 동기화 1.2.0 — package.json / vais.config.json / plugin.json / marketplace.json (2곳) / CHANGELOG

## [1.1.0] - 2026-05-23 — Brand-First Design Model

vais-code 의 ui design flow 를 **brand-first** 로 재정립. MUI 종속 (Material Design 톤
default → 모든 산출물 비슷한 미감) 해소. design phase 시작 시 사용자가 brand 를 선택하면
해당 brand 의 DESIGN.md (Google Stitch 포맷) 가 ui-designer single source of truth 로 작동.
71 brand 카탈로그 박제 (VoltAgent/awesome-design-md, MIT) — default 5 (claude / linear /
stripe / vercel / notion) 사전 박제 + 나머지 사용자 선택 시 lazy import.

### Added

- **`scripts/import-awesome-design-md.js`** — VoltAgent/awesome-design-md → `design-system/brands/{slug}/DESIGN.md` 박제. CLI: `--source` / `--brands` / `--all` / `--pre-bake` / `--dry-run` / `--force` / `--regen-index`. Idempotent + attribution comment prepend + MIT LICENSE 박제
- **`design-system/brands/`** — 71 brand DESIGN.md 카탈로그 (Google Stitch 포맷). default 5 (claude / linear / stripe / vercel / notion) 사전 박제 + INDEX.md 자동 생성 (8 카테고리 + Baked 컬럼) + LICENSE.md
- **`lib/brand-validator.js`** — `brandDesignPath` / `brandExists` / `listBakedBrands` / `loadBrandDesign` / `isKnownBrand` / `listAllBrandSlugs` / `getBrandContext`. INDEX.md 화이트리스트 파싱
- **`lib/status.js > getBrand / setBrand`** — `.vais/status.json > features.{feature}.brand` slug read/write. slug 패턴 검증 (`^[a-z0-9][a-z0-9-]{0,63}$`)
- **`vais.config.json > designSystem` 섹션** — 7 키 (model / brandRoot / defaultBrand / preBakedBrands / categorySource / selectionStrategy / blockOnMissingBrand)
- **2-step AskUserQuestion brand 선택** — Step 1: Hot 5 / Category 검색 / 직접 입력 / Default. Step 2: 카테고리 선택 시 8 카테고리 → brand 페이지네이션 (AskUserQuestion 4-option 제한 회피)
- **Lazy import** — 미박제 brand 선택 시 hook 이 자동 import script 호출. R1 (4.7M repo size) 95% 절감 (~220KB 사전 박제)
- **Slug 정규화** — `linear.app` → `linear`, `x.ai` → `xai` (≥3자 보장), `mistral.ai` → `mistral`. tld strip + concatenate 조합

### Changed

- **`hooks/design-mcp-trigger.js`** — `hasMasterDoc` (mui) → `hasBrandSelected` (brand). brand 미선택 시 block-soft + fallback chain (`VAIS_DEFAULT_BRAND` env → `vais.config.json > designSystem.defaultBrand`). 미박제 brand 선택 시 자동 import
- **`agents/cto/ui-designer.md` → v2.0.0** — "DS 자동 선택 (mui-first)" 섹션 제거 → "Brand 선택 + DESIGN.md 참조" 섹션 신설. tools 필드에서 `design_system_generate` 제거, `design_search` (UX heuristics 가드레일) 만 유지
- **`agents/cto/cto.md`** — design phase 위임 절차에 brand 선택 plot (5 step) 추가
- **`design-system/INDEX.md`** — `## mui` 섹션 → `## brands` 섹션. brand-first 모델 안내 + lazy import 가이드
- **CLAUDE.md / ONBOARDING.md / README.md** — design-system 언급 brand-first 모델로 갱신
- **MCP `design_system_generate` deprecate** — `lib/mcp-validator.js > hasMasterDoc / runGenerate` 에 `@deprecated` 주석. 외부 호출자 0 (grep 검증)

### Removed

- **`design-system/mui/`** — Material Design 톤 default 종속 해소를 위해 전체 제거 (116K, 19 컴포넌트 + 94 토큰 박제본)
- **`scripts/import-mui-design-system.js`** — mui 박제 importer 제거
- **`scripts/import-mui-helpers/`** — 8 helper 파일 (env / fetch-figma / fetch-mui / normalize / resolve / emit / components-data) 제거

### License Attribution

- `design-system/brands/LICENSE.md` — MIT License (VoltAgent, 2026). awesome-design-md upstream 출처 명시

### Migration Notes (Breaking)

- 기존 mui-first 산출물 (`docs/{feature}/02-design/`) historical 유지. 신규 피처부터 brand 모델 적용
- `features.{feature}.brand` 키 없는 legacy feature 는 다음 design 진입 시만 brand 선택 유도
- CI/자동화 환경은 `VAIS_DEFAULT_BRAND=<slug>` 환경변수 또는 `vais.config.json > designSystem.defaultBrand` 지정 권장
- `lib/mcp-validator.js > hasMasterDoc / runGenerate` 는 deprecated. 다음 major release 에서 삭제 예정 — 외부 호출자 없음 확인

## [1.0.2] - 2026-05-23

### Maintenance

- 문서/코드 주석의 내부 버전 라벨 일괄 제거 — 외부 사용자에게 불필요한 v0.50~v0.69 / v2.0~v3.0 변천사·아키텍처 라벨 100여 파일에서 정리 (~370 치환). 정체성 라벨 `v1.0.x GA`, 외부 의존성 버전 (Python3 ≥ 3.8, Keep a Changelog v1.1.0, SemVer v2.0.0), 컴포넌트 자체 ver (frontmatter `version:`, HTML 블록 마커, OJT 예시) 는 보존
- ONBOARDING.md 변경 이력 표 제거 — CHANGELOG.md 참조로 통합
- README.md `Version Highlights` 섹션 제거 — CHANGELOG.md 단일 정본

## [1.0.1] - 2026-05-22

### Maintenance

- `agentTeams.enabled` 프로젝트 default `true` 활성화 (1.0.0 GA opt-in 정책 자체 프로젝트 적용)
- `basic/` 하네스 참조 폴더 제거 (1년+ stale, v0.47 scaffold). 메타-규칙 4곳 정리 — `CLAUDE.md` 구조 트리/Do-NOT 섹션, `skills/vais/utils/commit.md`, `docs/vais-1-0-0-release/02-design/narrative-realignment.md`

## [1.0.0] - 2026-05-17 — organization-in-a-box GA

vais-code 공식 1.0.0 GA. v0.x 실험 단계 졸업 → **organization-in-a-box** (PO 1명이
부서장 OJT 매뉴얼로 가상 C-Suite 조직을 운영하는 도구) 정식 포지셔닝.
agent-teams v2 대화-합성 모델 안정화 opt-in GA. CC SendMessage real 통합 (v0.69.0).
status.json v4 스키마 확정. v0.5x 이후 누적 변경 정리.

### Added

- **organization-in-a-box GA narrative** — CLAUDE.md / ONBOARDING.md / marketplace
  description 일관화. PO 1명 + 부서장 OJT 4요소(framework/실무단계/의사결정패턴/산출물양식) 정식 포지셔닝
- **agent-teams v2 대화-합성 모델** — `conversation-orchestrator.js` + Lazy Consensus
  5-state FSM (draft / review-window / objection-raised / revision / consensus-reached /
  timeout). opt-in `agentTeams.enabled` (default false, 0.68.0)
- **CC SendMessage real 통합** — `simulationMode=false` 시 real SendMessage 호출.
  `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` 환경 변수 + CC 2.1+ 감지 (0.69.0)
- **synthesizer 라우팅** — `lib/ceo-algorithm.js` SYNTHESIZER_MATRIX + selectSynthesizer /
  selectParticipants / computeParallelGroup / detectDominantDomain (0.68.0)
- **합성문 + decisions-log 템플릿** — `templates/synthesis.template.md` (9섹션) +
  `templates/decisions-log.template.md`. mode + messageHash 컬럼 (0.69.0 enhance)
- **Sub-agent worktree 병렬 (패턴 D)** — `lib/worktree-manager.js` +
  `skills/vais/utils/subagent-dispatcher.js` (0.68.0)
- **status.json v4 마이그레이션 스크립트** — `scripts/migrate-status-v3-to-v4.js`
  (idempotent + .v3.bak 자동 백업 + atomic write, 0.68.0)
- **design-system MCP + mui catalog** — `mcp/design-system-server-runner.js` +
  `design-system/mui/` 토큰·컴포넌트 박제 (v0.61~0.62)
- **Knowledge Pack Tier-1A** — CEO Rumelt / CPO PRD OJT / CTO Architecture Decision
  (v0.66). `agents/{c-level}/knowledge/` lazy-load 패턴
- **ONBOARDING `#agent-teams-activation` 섹션 강화** — README 에서 직접 link 노출.
  Real SendMessage 활성 (env flag) + settings.json 경로 5 단계 안내. 강제 X, 안내 O

### Changed

- **organization-in-a-box 정체성** — v0.x "AI C-Suite 시뮬레이션" → 1.0.0
  "PO 1명이 부서장 OJT 매뉴얼로 가상 C-Suite 조직을 운영하는 도구" (v0.66+ 누적 확정)
- **CEO 진입 절차 v0.65.3** — `analyzeCEO()` 7차원 등급 표 출력 → activeCLevel 인용
  → AskUserQuestion. LLM 자체 라우팅 금지 (lib/ceo-algorithm.js 박제)
- **sub-agent 직접 박제 (v0.65+)** — `_tmp/` 폐기, 큐레이션 섹션 폐기
  → `docs/{feature}/{NN-phase}/{artifact}.md` 직접 Write (subdoc-guard v2.2)
- **frontmatter v2.1 슬림화** — 4 필수 필드 (owner/artifact/phase/feature). agent /
  generated / source / summary 는 optional auto-hydrate
- **clevel-main-guard v3.0** — v1 (5섹션 인덱스) + v2 (합성문 9섹션) 2모델 공존.
  `model-version` frontmatter 필드로 분기 (0.68.0)
- **CBO 통합 공식화** — CMO + CFO → CBO (v0.50 착수, v0.62 완료, 1.0.0 공식 기록)
- **README.md narrative 1.0.0 GA 갱신** — badge `version-0.65.3` → `version-1.0.0`,
  highlights/quickstart 표현을 1.0.0 GA + organization-in-a-box 기준으로 정렬
- **package-lock.json version sync** — root + dep 모두 stale 0.61.1 → 1.0.0 동기화

### Deprecated

*(1.0.0 기준 신규 deprecate 항목 없음. 이전 버전 deprecated 항목은 Removed 참조.)*

### Removed

- **CMO / CFO alias** — v0.62 에 제거 완료. 1.0.0 에서 공식 제거 기록
- **`_tmp/` 임시 폴더 모델** — v0.65 에 폐기 완료 (subdoc-guard v2.1 → v2.2)
- **legacy guides `docs/_legacy/v1/`** — v0.65+ 정리 완료. git history 보존
- **큐레이션 기록 섹션** (`✅ 채택 / ❌ 거절 / ✓ 병합`) — subdoc-guard 폐기 항목
- **`_tmp` / scratchpad / topic runtime fallback** — `lib/status.js > registerSubDoc`
  + `scripts/doc-validator.js` + `scripts/auto-judge.js` 의 legacy compatibility 제거.
  v0.65 sub-agent 직접 박제 전환 후 외부 호출자 0 확인 (안전 제거).
  Migration-only fixture 로 historical tests 격리
- **CMO / CFO 사용자 노출 표기** — CLAUDE.md / README.md / templates/design.template.md /
  agents/cbo/* 의 잔존 표기 제거. CBO 통합 완료 모델과 정합 (v0.50~v0.62 처리 + 1.0.0 표면 정리)

### Fixed

- **cross-model P0 alignment** — v0.66.1 hotfix (커밋 `6a4e7c4`). mandatory 규칙 cross-model 정합
- **design-system MCP 12 minor 부채** — v0.61. Python 3.10→3.8 minimum, Hard fail 정책,
  observation-D1 패턴
- **workflow-contract v2.2 7단계 정렬** — v0.67.0. phase/owner/activation/artifact/path/
  validator 계약 + mandatoryPhases backward-compat (cross-review 권고 2항 해소)
- **conversation-orchestrator allowedActors 누락** — v0.69.0 회귀 fix.
  `_validateActor` whitelist 에 `participants` 1줄 추가 (288/288 tests pass 회복)
- **`scripts/check-legacy-paths.sh` macOS bash 3.x 호환** — `mapfile` 미지원으로 release
  pre-commit 차단되던 issue. `while IFS= read -r` 패턴으로 교체 (line 63 / 65)

### Security

- **T1 SendMessage body 시크릿 grep** — `_scanSecrets()` 4 regex (password/secret/
  api_key/token) 매치 시 throw. 송신 직전 검사 (v0.69.0)
- **T2 actor 화이트리스트** — `_validateActor()` parallelGroup + participants 외 actor
  silent drop + log warn (v0.69.0)
- **T3 main→sub 일방향 정책** — `_enforceMainSubDirectionality()` sub-agent caller 시
  throw (v0.69.0)
- **T4 agentTeams.enabled=true 모르게 활성화 방지** — validate-plugin warning
  (validateAgentTeamsConfig, v0.68.0)
- **T6 Sub-agent merge race** — worktree-manager mergeBack AskUserQuestion + lint/test
  게이트 (v0.68.0)
- **T7 Stale worktree** — listStale + `/vais teams cleanup` 사용자 명시 호출만 (v0.68.0)
- **T8 Sub→Sub SendMessage 금지** — work-rules.md v2.3 line 80 박제 (v0.68.0)

### Migration Guide

- **기본 동작**: 0.69.0 byte-level 동등 (`agentTeams.enabled: false` default).
  업그레이드 즉시 사용 가능. 코드 변경 불필요.
- **status.json v3 → v4**: `node scripts/migrate-status-v3-to-v4.js`
  (idempotent, .v3.bak 자동 생성. v3 사용자만 필요)
- **v2 대화-합성 활성**: `vais.config.json > orchestration.agentTeams.enabled: true`
  + Claude Code 2.1+ + `export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`
- **기존 main.md**: frontmatter `model-version: v1` 1줄 추가 권장 (선택, 본문 변환 X)
- **design-system MCP**: Python 3.8+ 필요. opt-out: `vais.config.json >
  orchestration.mcp.enabled: false`

---

## [0.69.0] - 2026-05-17 — agent-teams-sendmessage-real: CC SendMessage 실 통합 (Real Mode)

Claude Code 내장 SendMessage 도구를 vais-code Lazy Consensus orchestrator 에 통합. v0.68 의 시뮬레이션-only 모델 → **조건부 real 대화 모드** 도입. `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` 환경 변수 또는 `~/.claude/settings.json` 동명 키 활성 시 진짜 SendMessage 사용. 미활성 시 0.68.0 byte-level 동등 simulation graceful degradation.

피처: `agent-teams-sendmessage-real`. 5 surface 변경 (+232 lines) + 4 신규 test 파일 (+1312 lines, 40 case) + 11 docs (~1544 lines). 288/288 tests pass + validate-plugin 0 err / 0 warn.

### Added

- **CC SendMessage 통합** — `skills/vais/utils/conversation-orchestrator.js` 의 `_sendReviewRequest` 가 `simulationMode=false` 일 때 real `sendMessageFn` 호출. event 객체 schema 에 `mode: 'real' | 'simulated'` + `messageHash: string | null` 필드 추가
- **`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` flag 감지** — `lib/cc-version-detect.js` 의 `detectExperimentalAgentTeamsFlag()` 신규 export. 우선순위: `process.env` → `~/.claude/settings.json`. truthy 값 (`"1"`, `"true"`) 만 enable
- **`simulationMode` 필드** — `checkAgentTeamsAllowed(enabledConfig)` 반환에 `simulationMode: boolean` 추가. enabled=true + version OK + flag missing → `allowed: true, simulationMode: true` (graceful degradation)
- **T1 시크릿 grep** — `_scanSecrets()` 가 SendMessage body 송신 직전 4 regex (password/secret/api_key/token) 매치 시 throw
- **T2 actor 화이트리스트** — `_validateActor()` 가 `parallelGroup + participants + ['main', synthesizer]` 외 actor 시 silent drop + log warn (파이프라인 중단 방지)
- **T3 main→sub 일방향 정책** — `_enforceMainSubDirectionality()` 가 `callerContext='sub-agent'` 시 throw. review-window 진입 최선두 배치
- **session-start hook 경고 4 조건** — `agentTeams.enabled=true` + env flag missing 시 stderr 1줄 + ONBOARDING 링크. CC < 2.1 시 별도 경고. hard fail 방지 try/catch
- **ONBOARDING.md "Agent Teams 활성화 (선택)"** 섹션 — anchor `#agent-teams-activation`. 5 단계 (CC 버전 / env / settings.json / vais.config / 검증) + Graceful Degradation 표
- **decisions-log template enhance** — events 표 헤더에 `mode` + `messageHash` 컬럼 추가. 하위호환 주석 (v1.0 timeline 의 빈 컬럼 허용)
- **신규 4 test 파일** — `tests/cc-version-detect-flag.test.js` (11 case) + `conversation-orchestrator-sendmessage.test.js` (13 case) + `session-start-hook-warning.test.js` (6 case) + `agent-teams-sendmessage-integration.test.js` (7 case). 9/9 AC cover

### Changed

- `skills/vais/utils/conversation-orchestrator.js` — ConversationSession constructor 가 `simulationMode` capture + `dryRun` 하위호환. `log()` 가 5·6번째 파라미터 (mode + messageHash) 기본값으로 4파라미터 기존 호출 호환
- `lib/cc-version-detect.js` — `checkAgentTeamsAllowed()` 가 4 분기 (enabled=false / version 부족 / flag set / flag missing) 정확 반환

### Fixed

- **회귀 fix** — design 명세 `allowedActors` 가 `participants` 누락. `_validateActor` whitelist 에 `participants` 1줄 추가로 기존 FSM 테스트 2건 (`lazy-consensus-fsm.test.js`) 복구. 288/288 tests pass 회복

### Documentation

- `docs/agent-teams-sendmessage-real/` 11 산출물 (~1544 줄) — ideation/plan/design/do/qa/report 전체 phase. Research 발견 (Issue #47021) + T1~T3 mitigation + Gate C 권고 + 5 Lessons Learned + 1.0.0 narrative 의존 해소 박제

### Migration Guide

- **기본 동작**: 0.68.0 byte-level 동등 (`agentTeams.enabled: false` default). 업그레이드 즉시 사용 가능.
- **Real 모드 활성**: `export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` + `vais.config.json > orchestration.agentTeams.enabled: true` + Claude Code 2.1+
- **검증**: `/vais status` 출력 또는 session-start 경고 부재 확인
- **Rollback**: `agentTeams.enabled: false` 1줄 토글 (즉시 회귀)

### Known Issues

- AC-CSO-5 Gate C (code-reviewer 독립 리뷰) — 본 release 외 위임 권고. 1.0.0 release 직전 수행
- design 명세 `flag-detection-design.md` §2-B 의 whitelist 명세 보강 candidate (별도 PR)

---

## [0.68.0] - 2026-05-16 — agent-teams-orchestration: v2 대화-합성 모델 도입

Claude Code 2.x Agent Teams (SendMessage + background sessions + worktree) 를 vais-code 오케스트레이션에 도입. **v1 (병렬-생산 후 머지) 에서 v2 (대화-합성) 로 pivot** — 사용자 직관 질문 "에이전트끼리 얘기해서 하나의 문서로 작성하는건가?" 가 트리거. opt-in 비파괴 토글 (`agentTeams.enabled` default false) 로 0.67.0 byte-level 동등 동작 보장.

피처: `agent-teams-orchestration` (v2 대화-합성). 29 파일 변경 (18 신규 + 11 수정) + 10 docs + 8 v1 archive. lint pass + 309/312 tests pass + validate 0 err / 0 warn / 16 info.

### Added

- **v2 대화-합성 모델** — `skills/vais/utils/conversation-orchestrator.js` (ConversationSession + Lazy Consensus 5-state FSM: draft / review-window / objection-raised / revision / consensus-reached / timeout)
- **synthesizer 라우팅** — `lib/ceo-algorithm.js` 5 신규 export (selectSynthesizer / selectParticipants / computeParallelGroup / detectDominantDomain / SYNTHESIZER_MATRIX) + analyzeCEO 4 신규 필드 (parallelGroup / synthesizer / participants / dominantDomain / conversationMode)
- **합성문 + decisions-log 템플릿** — `templates/synthesis.template.md` (9 섹션 표준) + `templates/decisions-log.template.md` (timeline + Lazy Consensus 상태 + 참여 actor)
- **Sub-agent worktree 병렬 (패턴 D)** — `lib/worktree-manager.js` (createWorktree / mergeBack / listStale / cleanupWorktree, cleanup 은 `{ confirm: true }` 강제) + `skills/vais/utils/subagent-dispatcher.js`
- **status.json v4 마이그레이션** — `scripts/migrate-status-v3-to-v4.js` (idempotent + .v3.bak 백업 + atomic write)
- **lock + synthesisHistory API** — `lib/status.js` 9 신규 export (acquireLock / releaseLock / isStaleLock / acquireSubagentLock / releaseSubagentLock / listSubagentLocks / recordSynthesis / getSynthesisHistory / getActiveFeatures)
- **CC 버전 감지** — `lib/cc-version-detect.js` (Claude Code 2.1+ 감지 + agentTeams allowed 종합 판정 + sequential fallback)
- **Skills 4 신규** — `skills/vais/utils/teams-status.md`, `teams-cleanup.md`, `schedule-cso.md`, `schedule-cbo.md`
- **validate-plugin 3 신규 validator** — validateAgentTeamsConfig (T4 mitigation) / validateStatusV4Schema / validateSynthesisConsistency (C1~C2 일관성)
- **session-start v4** — `activeFeatures[]` 다중 마커 (Set 기반) + v4 안내 메시지
- **신규 4 test 파일** — lazy-consensus-fsm (6 case) + subagent-worktree-merge (6 case) + worktree-merge-safety (T6 4 case) + synthesis-consistency (C1~C4 3 case)
- **Mandatory Rules** — CLAUDE.md #18 (agentTeams opt-in) + #19 (sub-agent worktree) + #20 (합성문 v2 + Lazy Consensus)
- **vais.config.json** `orchestration.agentTeams` 섹션 10 필드

### Changed

- `agents/_shared/clevel-main-guard.md` + `.full.md` v2.2 → v3.0 — v1 (5섹션 인덱스) + v2 (합성문 9섹션) 2 모델 공존 규칙. frontmatter `model-version` 필드로 분기. 기존 5 완료 피처는 본문 변환 X.
- `agents/_shared/work-rules.md` v2.2 → v2.3 — SendMessage v2 정책 (C↔C 허용, sub→sub 금지) + Lazy Consensus 정책 박제
- `agents/ceo/ceo.md` — analyzeCEO 호출 시 synthesizer + participants + parallelGroup + dominantDomain + conversationMode 5 신규 필드 표시
- `agents/cto/cto.md` — Do phase `agentTeams.subagentSessions` 토글 분기 (패턴 C vs D), 패턴 D 활성 시 worktree-manager 호출 책임 + mergeBack 시 AskUserQuestion 강제

### Security

- **T1** SendMessage C-Level 통신 오용 → work-rules.md v2.3 박제
- **T4** agentTeams.enabled=true PR commit 모르게 활성화 → validate-plugin warning
- **T6** Sub-agent merge race → worktree-manager mergeBack lint/test 게이트 (CSO-G6 test)
- **T7** Stale worktree → listStale + teams-cleanup 사용자 명시 호출만 (memory feedback_no_auto_git_restore 정합)
- **T8** Sub→Sub SendMessage → work-rules.md v2.3 line 80 grep 매치 (CSO-G7)

### Migration Guide

- **기본 동작**: 0.67.0 byte-level 동등 (`agentTeams.enabled: false` default)
- **v2 활성**: `vais.config.json > orchestration.agentTeams.enabled = true`
- **status.json v3 → v4**: `node scripts/migrate-status-v3-to-v4.js` (idempotent, 백업 자동 생성)
- **기존 5 완료 피처 main.md**: frontmatter `model-version: v1` 1줄 추가 권장 (선택, 본문 변환 X)
- **신규 피처 (agentTeams 활성)**: 합성문 9섹션 + decisions-log 표준 자동 적용

## [0.67.0] - 2026-05-14 — workflow-contract-alignment: v2.2 alignment + cross-review 권고 해소

VAIS Code 의 content/workflow contract 를 7 단계로 정렬. contract matrix 박제 + shared guard v2.2 전파 (45 sub-agent + 6 C-Level) + phase router 정합 + agent prompt artifact path 정렬 + template phase index/body 분리 + knowledge lazy-load 정렬 + runtime/validator drift 정리. Claude 3rd-reviewer cross-review 권고 2 항 (W-SCOPE 정합 / mandatoryPhases retroactive backward-compat) 통합 해소.

피처: `workflow-contract-alignment` (코덱스 작업) + Claude cross-review + recommendations-fix. 113 files (109 modified + 4 신규 + 17 doc artifacts).

### Added

- **`docs/workflow-contract-alignment/01-plan/workflow-contract-matrix.md`** — phase/owner/activation/artifact/path/validator 계약 매트릭스. 본 sprint 이후 모든 alignment 작업의 기준선.
- **`docs/workflow-contract-alignment/04-qa/cross-review-by-claude.md`** — 3rd-reviewer 독립 재검증. 코덱스 self-QA 의 8 claim 모두 명령 재현 PASS + legacy 4 패턴 잔존 0 grep + CEO 회귀 9/9 + mandatoryPhases 동기화 확인. Verdict PASS w/ 권고 2.
- **`docs/workflow-contract-alignment/03-do/recommendations-fix-log.md`** — cross-review 권고 1+2 통합 해소 로그.
- **5 stage do logs** (`shared-guard / phase-router / agent-prompt / template / knowledge`) + **5 stage qa reports** + final-validation-report.
- **`agents/_shared/clevel-main-guard.full.md`** v2.2 정본 (main.md 5섹션 index-only + Decision Record append-only + Owner 컬럼 필수).
- **이전 박제 retroactive backfill**: `docs/vais-positioning-rethink/05-report/main.md` (5섹션 stub), `docs/v0-66-1-hotfix-alignment/02-design/main.md` + `05-report/main.md` (5섹션 stub, design/report 의도 생략 정당성 명시), `docs/vais-positioning-rethink/01-plan/plan-rationale.md` 상단 scope 섹션 append.

### Changed

- **CTO mandatoryPhases** — `vais.config.json.workflow.mandatoryPhases` + `lib/status.getMandatoryPhases('cto')` 에 `report` 추가. CTO PDCA = plan→design→do→qa→report (5 phase).
- **shared guard v2.2 전파** — 6 C-Level main + 45 sub-agent inline guard 블록 정합. `scripts/patch-clevel-guard.js` + `scripts/patch-subdoc-block.js` 가 separator 없는 기존 inline block 과 중복 managed block 모두 idempotent 갱신.
- **C-Level main.md 정책** — owner H2 섹션 중심 → 5섹션 index 중심 (Executive Summary / Decision Record / Artifacts / CEO 판단 근거 / Next Phase). legacy owner H2 는 보존 대상.
- **subdoc-guard.md** — 고정 예시값 (`owner: cto`, `artifact: prd`) 제거 → 역할 중립 placeholder.
- **PRD 정본 경로** — `01-plan/prd.md` (이전 `03-do/main.md` 본문 박제 → deprecated). `scripts/auto-select-template.js` 도 동일하게 정렬.
- **CPO/CSO 라우터** — CTO식 mandatory phase 순서 강제 제거. CEO algorithm 활성화 phase 만 실행.
- **CBO/COO** — Secondary 명시 호출 (`/vais cbo plan|do|qa`, `/vais coo plan|do|qa`) 만으로 활성. CEO 자동 라우팅 X.
- **C-Level agent prompt** — `main.md` 본문 산출물 지시 → direct artifact path 지시. CEO/CPO author sub-agent 의 `_tmp` scratchpad/큐레이션 대기 → direct artifact 저장.
- **templates** — phase index 와 artifact body 역할 분리. `main-md.template.md` 가 phase index 전용.
- **knowledge lazy-load** — old PRD path, retired COO agent, Secondary phase omission, QA metric source drift 정리.
- **버전 일괄 0.66.1 → 0.67.0** — package.json + vais.config.json + .claude-plugin/{plugin,marketplace}.json (metadata + plugins[0]) + CLAUDE.md 헤더 + ONBOARDING.md "현재 버전" 라벨.

### Fixed

- **`scripts/agent-start.js`** — retired `release-engineer` 제거, split COO agents (release-notes-writer, ci-cd-configurator, container-config-author, migration-planner, runbook-author, sre-engineer, release-monitor, performance-engineer) 추가. P1-δ 완전 해소.
- **`scripts/doc-validator.js` `validateScopeContract`** — (a) `01-plan/main.md` 외 plan body artifact (tech-plan.md / plan-rationale.md / plan.md) fallback 검사 추가, (b) regex `\b` 제거 — 한글 매치 버그 봉합 (`요청 원문` 의 `문` 다음 word-boundary false 로 매치 실패하던 원인) + numeric prefix (`## 0. `) 와 parenthetical suffix 허용. W-SCOPE-01/02/03 false-positive 봉합.
- **`scripts/doc-validator.js` `validateDocs`** — empty-feature 자동 인식 (재귀 walk) + ideation-only 자동 인식. historical/empty feature folder retroactive mandatory 검사 skip.
- **`lib/patch-block.js`** — separator 없는 기존 inline block 과 중복 managed block 안전하게 갱신 (idempotency 보강).
- **doc-validator W-MRG-03** — 5섹션 phase index 를 current model 로 인식. P1-ε 완전 해소.

### Documentation

- **`CLAUDE.md`** + **`ONBOARDING.md`** — 0.67 sprint 요약 라벨 갱신.
- **`agents/_shared/work-rules.md`** — workflow contract matrix 참조 추가.

### Testing

- **`tests/clevel-coexistence.test.js`** + **`tests/status.test.js`** — +28 + +26 라인. mandatoryPhases report 포함 / 5섹션 index 인식 케이스 추가. 합계 290 → 293 tests.

### Compatibility

- Backward compat code 유지: 옛 `_tmp` scratchpad 기록, 옛 QA fallback parsing, owner H2 main.md (legacy). Current active prompt/template/knowledge/validator guidance 는 모두 5섹션 index + direct artifact contract 가리킴.

### 검증 결과

- `npm test`: 293 / 290 pass / 3 skipped / 0 fail
- `npm run lint`: clean
- `node scripts/vais-validate-plugin.js .`: 0 errors / 0 warnings
- `node scripts/doc-validator.js cto {feature}`: 5 피처 (vais-positioning-rethink, v0-66-1-hotfix-alignment, multimodel-repo-analysis, clevel-doc-coexistence, workflow-contract-alignment) 모두 `passed: true`
- `node scripts/template-validator.js templates --depth-check`: 38/38 templates valid
- CEO 라우팅 v0.66.1 hotfix 호환: 회귀 9/9 PASS, `input` 알리아스 dogfood 정상

---

## [0.66.1] - 2026-05-12 — v0-66-1-hotfix-alignment: cross-model P0 정합 hotfix

Codex / Claude / Gemini 3 모델 cross-model 분석 (`docs/multimodel-repo-analysis/`) 에서 합의된 **P0 3 항** (α `analyzeCEO` 인터페이스 / β 버전 메타 / γ session-start 명령 안내) 을 1 PR 로 봉합. v0.66.0 GA tag 는 유지하고 hotfix release 로 분리.

피처: `v0-66-1-hotfix-alignment`. ~85 분 작업.

### Fixed

- **`lib/ceo-algorithm.js`** — `analyzeCEO` 진입에 `rawText || input` 폴백 1 줄 + JSDoc 명시. v0.65.3 문서 (`agents/ceo/ceo.md`) 가 `{input: ...}` 으로 안내한 흔적으로 인해 `rawText = undefined` → 모든 7 차원 default 등급 → CEO 라우팅 무력화되던 P0 버그 봉합. 3 모델 (Codex P0-1 / Claude §1.1 / Gemini #1) 동일 진단.
- **`agents/ceo/ceo.md`** — 호출 안내를 `{rawText: '<사용자 원문>', feature: ...}` 정본 표기로 정정. 코드와 문서 단일 SoT 화.
- **`hooks/session-start.js`** — 첫 진입 안내 명령을 4-토큰 형식 (`/vais ceo ideation {기능}` + `/vais cto plan {기능}`) 으로 정렬. output style strict 4-token 강제와 정합. P0-γ.
- **`.claude-plugin/marketplace.json`** — description 의 "frontmatter 8 fields" → "frontmatter 4 mandatory fields (owner/artifact/phase/feature)" 정정. v2.1 정책 단일화.

### Changed

- **버전 일괄 0.66.0 → 0.66.1**: `package.json`, `vais.config.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` (metadata + plugins[0]).
- **`CLAUDE.md`** 헤더 ("v0.65.3" → "v0.66.1"), **`ONBOARDING.md`** 현재 버전 라벨 ("v0.65.3" → "v0.66.1"). 역사적 "v0.65.3 도입" 표기 (CEO 진입 절차 박제 시점 등) 는 fact 보존 위해 유지.

### Added — Regression test

- **`tests/ceo-algorithm.test.js`** (9 케이스) — rawText 정본 / input 알리아스 backward-compat / 입력 누락 falsy / 7 차원 등급 산출 / activeCLevel 4 primary 한정 / secondary 제외 / always artifact 보장 / GRADE_ORDER 단조성. 휴리스틱 변경에 brittle 하지 않도록 `gradeAtLeast` 로 단조성만 검증.

### Cross-Model 분석 산출물 (ideation phase 박제)

- **`docs/multimodel-repo-analysis/00-ideation/`** — Codex / Claude / Gemini 각 분석 + synthesis (3 모델 합의·unique·충돌·통합 우선순위 10 항·옵션 A/B/C). 본 hotfix = synthesis §5 옵션 A 의 실행 결과.

### Not in scope (v0.66.2 / v0.67 이연)

- P1: COO 마크다운 release-engineer 잔여 + `agent-start.js` whitelist 동적화, doc-validator W-MRG-03 v2.1 정렬, M0 4 메커니즘 운영 검증, PO 진입점 일관화.
- P2: Knowledge Pack 3 C-Level (CSO/CBO/COO) OJT 4 요소 보강, design-system MCP 산출 위치 정책 명시, vendor env 문서화.

---

## [0.66.0] - 2026-05-10 — vais-positioning-rethink: Organization-in-a-box 정체성 박제

**정체성 재정의** — vais-code = *organization-in-a-box* (부서장 매뉴얼). PO 1 명이 부서장 OJT 매뉴얼을 통해 가상 C-Suite 조직을 운영하는 도구. claude-code native 진화 (plan/review/parallel agents) 와의 차별화 = *부서장 OJT 4 요소* (framework + 실무 단계 + 의사결정 패턴 + 산출물 양식) 박제.

피처: `vais-positioning-rethink`. 16 commits (Sprint W1+W2). PRD v1→v2 Lean Rewrite (-49% 분량) + Design Lean Rewrite (-37%) 통해 *plan 자체가 doc 폭증 화두 위반하지 않게* 박제.

### Added — M0 (Ideation Continuity, 4 메커니즘)

- **`lib/status.js`** — ideation 진행 상태 4 helpers (`setIdeationProgress` / `getIdeationProgress` / `listInProgressIdeations` / `clearIdeationProgress`). `features.{name}.ideation = { inProgress, lastTurn, workingNotesPath, mainMdPath, lastUpdated }`.
- **`lib/llm-heuristic.js`** — Anthropic SDK wrapper (`@anthropic-ai/sdk` ^0.30.0, `optionalDependency`). `judgeTurnWorth()` async — claude-haiku-4-5 SYSTEM_PROMPT 로 KEPT/SKIP + decisionKeywords 판정. SDK 미설치/API 키 부재/timeout/JSON 파싱 실패 모두 default SKIP fallback.
- **`lib/m0-record-turn.js`** — Stop hook 으로부터 spawn 되는 detached worker. transcript JSONL parse → 마지막 user+assistant turn 추출 → judgeTurnWorth → KEPT 시 working-notes append + decisionKeywords 시 main.md Decision Record 행 append. 모든 실패 silent `process.exit(0)`.
- **`scripts/stop-handler.js`** — `child.unref()` 로 fire-and-forget worker spawn. ideation.inProgress=true + transcript_path 가용 시에만 발동 (BC + 무영향).
- **`hooks/checkpoint-keyword.js`** — UserPromptSubmit handler. 5 키워드 (`체크포인트` / `여기까지 정리` / `여기까지정리` / `checkpoint` / `summary so far`) 감지 → main.md Decision Record 마지막 3 + working-notes 마지막 entry 추출 → additionalContext 출력.
- **`hooks/session-start.js`** — `listInProgressIdeations()` 호출 추가 + `_renderIdeationRestore()` 함수로 in-progress ideation 발견 시 5 줄 요약 prepend.
- **`hooks/hooks.json`** — UserPromptSubmit 이벤트에 `checkpoint-keyword.js` 등록 1 항목.

### Added — M1 Knowledge Pack Tier-1A (3 부서장 OJT)

manual @include Knowledge Index — H4 PoC 결과 (autonomous lazy-load 미동작 — `docs/vais-positioning-rethink/03-do/poc-result.md`) 로 *literal "Read X 후 답변"* 형식 채택.

- **`agents/ceo/knowledge/rumelt-strategy-kernel.md`** (211 줄, 6,819자) — Rumelt *Good Strategy / Bad Strategy* + Diagnosis-Guiding Policy-Coherent Actions 인과 사슬 + 5 Step 워크숍 + Bad Strategy 4 함정 + ADR 양식 + R-1 vais-positioning-rethink 자기 적용 사례.
- **`agents/cpo/knowledge/prd-writing-ojt.md`** (215 줄, 6,675자) — PRD ≠ Spec/Plan/Brief + Cagan 8 섹션 의미 + 5 Step 작성 OJT (JTBD Bob Moesta 5 질문 + Working Backward) + 흔한 실수 7 + 부록 결정 매트릭스 + R-1 PRD v1→v2 Lean Rewrite 회고.
- **`agents/cto/knowledge/architecture-decision.md`** (233 줄, 11,690byte) — Decision/Design/Implementation 분리 + Reversibility 4 등급 + C4 4 Level + 5 Step OJT (Trigger → Context+Constraint+Assumption → ≥3 옵션 → Trade-off Matrix → ADR) + 흔한 실수 7 + Trade-off Catalog 7 dilemma + MADR v3 template + R-1 자기 적용 3 ADR.

### Changed

- **`agents/{ceo,cpo,cto}/{ceo,cpo,cto}.md`** — Knowledge Index lazy-load → manual @include 형식 통일. 4 Primary 중 3 개 (CEO 3 + CPO 4 + CTO 6 = 13 entries) 적용. CSO 는 Tier-1B v0.67+ 이연.
- **`CLAUDE.md`** — "What This Project Is" 섹션 첫 줄에 정체성 1 줄 추가 — *organization-in-a-box (부서장 매뉴얼)*. KR4 직접 충족.

### Validated — KR3 dogfood A/B 5/5 PASS

`docs/vais-positioning-rethink/03-do/dogfood-ab-result.md` — 5 grep metric:

| Metric | 결과 |
|--------|------|
| M1 파일 존재 | Tier-1A 3/3 (31,475 byte) ✅ |
| M2 manual @include 진입점 | 13 entries ✅ |
| M3 OJT 4 요소 헤딩 | 12/12 (100%) ✅ |
| M4 R-1 자기 적용 인용 | 6 회 (3+2+1) ✅ |
| M5 vanilla CC 차별화 | 13 vs 0 hit ✅ |

### Deferred to v0.67+

- M1-B Tier-1B Knowledge Pack (CSO/CBO/COO 부서장 OJT) — 외부 도메인, contributor 확보 후
- Target-app Bootstrap (end-user app CLAUDE.md 자동 생성)
- README/AGENTS.md 정체성 대외화
- Runtime instrumentation — Read tool 호출 시 OJT 파일 grep 카운트 (정적 grep → 동적 측정)
- OJT budget 5,000자 → 7,000자 재조정 (실측 평균 ~6,750자 기반)

### Known Limitations

- M0-① working-notes 자동 누적 — *본 vais-positioning-rethink ideation* 은 inProgress=false 라 미발동. 다음 ideation feature 에서 실 운영 검증 필요 (KR1 의 운영 검증 후속).
- 정적 grep 한계 — sub-agent 가 Knowledge Index 의 Read 지시를 *실제로* 따르는지는 runtime instrumentation (v0.67+) 까지 보류.

## [0.65.3] - 2026-05-07 — CEO 진입 절차 박제 (PO 의도 매핑 객관화)

`embed-ceo-entry-procedure` 후속 패치. PO 감사 결과 `lib/ceo-algorithm.js` (197줄) 7 차원 알고리즘은 코드로 박제됐지만 `agents/ceo/ceo.md` 가 호출 절차를 명시 안 해 "CEO 가 LLM 자체 판단으로 라우팅 가능" 갭 발견 → vais-code 의 핵심 가치 (PO 의 자연어 의도 → 객관 알고리즘 매핑) 가 LLM 환각에 좌우될 위험.

### Changed

- **`agents/ceo/ceo.md`** — "운영 모드" 직후 신규 섹션 "**CEO 진입 절차 (v0.65.3)**" 박제. 4 단계 강제:
  1. `lib/ceo-algorithm.js` 의 `analyzeCEO(request)` Bash 호출 (7 차원 등급 + activeCLevel + artifactPlan 반환)
  2. 7 차원 등급 표를 응답에 직접 출력 (펜스 밖 마크다운, F8 규칙)
  3. `activeCLevel` 결과를 baseline 으로 인용 (LLM 보강은 차이 사유 1줄 명기 후에만 허용)
  4. AskUserQuestion 클릭으로 사용자 승인 (텍스트 선택지 출력 갈음 금지, F9 규칙)
  
  예외: absorb 모드 (`references/_inbox/`) + ideation 모드는 별도 흐름 유지.

- **`skills/vais/phases/ceo.md`** — 진입 부분에 v0.65.3 절차 reference 한 줄 추가. `/vais ceo` 진입점에서 절차 강조.

- **`agents/_shared/work-rules.md`** — 신규 섹션 "**CEO 알고리즘 인용 규칙 (v0.65.3)**" 추가. 다른 C-Level / sub-agent 가 CEO 결정을 받을 때 main.md "CEO 판단 근거" 섹션에 7 차원 등급 표 인용 의무화. LLM 자체 라우팅 변경 시 사유 1줄 기록 강제. `lib/ceo-algorithm.js` 변경 시 본 컨벤션도 동기 갱신 명시.

- **버전 동기화**: package.json / vais.config.json / .claude-plugin/{plugin,marketplace}.json — 0.65.2 → 0.65.3.

### 검토 후 보류 (v0.65 anti-boilerplate 정신과 충돌)

PO 피드백 ("템플릿 강제하면 문서만 양산") 반영하여 다음 후보 제외:
- ~~Knowledge Load Trigger 매트릭스 (A2)~~ — LLM 자율판단과 효과 차이 작음, 토큰만 ↑
- ~~Sub-agent → template 강제 (A3)~~ — v0.65.0 의 Anti-Boilerplate (헤딩 52→22, frontmatter 8→4, plan-stub 신규) 와 정면 충돌
- ~~Blind spot knowledge 9 신규 MD (A4)~~ — 별도 결정 영역, 실제 막힐 때 1~2 MD 점진 추가가 자연스러움
- ~~PDCA 순서 hook (A5)~~ — lean mode 의 "자동 진행" 정신과 충돌

### Verification

- `grep -q "CEO 진입 절차" agents/ceo/ceo.md` → 박제 확인
- `node -e "const a=require('./lib/ceo-algorithm'); console.assert(typeof a.analyzeCEO === 'function')"` → 함수 노출 확인
- `node scripts/vais-validate-plugin.js` → 0 errors / 0 warnings (15 info 동일)
- `node scripts/patch-clevel-guard.js --dry-run` → 6/6 idempotent
- `node scripts/patch-subdoc-block.js --dry-run` → 45/45 idempotent
- `node scripts/auto-select-template.js --feature=ceo-procedure --json` → smoke 통과

### Effect (추정)

- **PO 의도 정렬**: CEO 가 algorithm 결과를 baseline 으로 인용 의무화 → LLM 환각 라우팅 차단
- **추적성**: main.md "CEO 판단 근거" 섹션이 7 차원 등급 표 인용 → 의사결정 사후 검증 가능
- **유지보수성**: `lib/ceo-algorithm.js` 7 차원 정의 변경 시 단일 정본 갱신만으로 전체 흐름 동기

### Rollback

- 단일 commit. `git revert <sha>` 한 줄로 전체 회귀
- lean mode 와 호환 — config 토글 불필요 (`vais.config.json` 변경 없음)

## [0.65.2] - 2026-05-07 — templates/ 정합성 정리 (v0.57 잔재 + dead 템플릿 제거)

`align-templates-to-v065-model` 후속 패치. v0.65.0 sub-agent 직접 박제 모델로 전환 후에도 `templates/` 안에 v0.57 시대 잔재 (subdoc.template.md / Topic Documents / Scratchpads inject) 와 secondary C-Level dead 템플릿 (finance / ops) 이 남아있어 모델 일관성 저해. 정보 손실 0 (대체 정본 모두 존재 — `agents/_shared/subdoc-guard.md` v2.1 / `templates/biz/*.md` / `templates/how/*.md` sub-agent artifact).

### Removed

- **`templates/subdoc.template.md`** (55줄) — v0.57 `_tmp/` scratchpad 모델 폐기 완료. DEPRECATED 헤더 + "REMOVE-IN: v2.1" 명시. 정본 = `agents/_shared/subdoc-guard.md` v2.1 (`scripts/patch-subdoc-block.js` 가 45 sub-agent 에 inline 주입).
- **`templates/finance.template.md`** (43줄) — 참조 0건. CBO 는 secondary C-Level (명시 호출). CBO design phase 산출물은 `agents/cbo/{financial-modeler,pricing-analyst,unit-economics-analyst}.md` 가 `templates/biz/*.md` artifact 로 직접 박제.
- **`templates/ops.template.md`** (46줄) — 참조 0건. COO 도 secondary. COO 산출물은 `templates/how/{ci-cd-pipeline,runbook,dockerfile,monitoring-config,migration-plan}.md` sub-agent artifact 로 분리.
- **`scripts/patch-phase-templates-subdoc.js`** (95줄) — 호출 0건. v0.57 모델 전용 inject 도구 (Topic Documents + Scratchpads 섹션 5 phase template 에 주입). sub-agent 직접 박제 + main-md 5섹션 인덱스 모델로 대체. `vais.config.json > subDocPolicy.scratchpadPreserve = false` (v0.64+) 가 _tmp 모델 비활성화 확정.
- **5 phase template 의 `<!-- v0.57 subdoc-section begin/end -->` 블록**:
  - `templates/design.template.md` (302~324, ~22줄)
  - `templates/do.template.md` (97~119, ~22줄)
  - `templates/qa.template.md` (183~205, ~22줄)
  - `templates/report.template.md` (86~94, ~8줄)
  - `templates/ideation.template.md` (42~60, ~18줄)
  Topic Documents + Scratchpads 섹션 모두 제거. 각 template 의 frontmatter v2.1 + main-md 5섹션 패턴은 그대로 유지 (inject 블록은 변경 이력 헤딩 직전이라 후행 섹션 영향 없음).

### Changed

- **버전 동기화**: package.json / vais.config.json / .claude-plugin/plugin.json / .claude-plugin/marketplace.json — 0.65.1 → 0.65.2.

### Verification

- `grep -r "v0.57 subdoc-section\|patch-phase-templates-subdoc"` → 0건 (잔재 완전 제거).
- `node scripts/vais-validate-plugin.js` → 0 errors / 0 warnings (15 info, v0.65.1 동일).
- `node scripts/patch-clevel-guard.js --dry-run` → 6/6 동일 버전 스킵 (idempotent).
- `node scripts/patch-subdoc-block.js --dry-run` → 45/45 동일 버전 스킵 (idempotent).
- `node scripts/auto-select-template.js --feature=template-cleanup --json` → smoke 통과.
- doc-validator unit smoke (v0.65.1 동일): 4-field artifact = 0 warning ✓.

### 보존 대상 (변경 없음)

- 4-tier plan templates: `plan-{stub,minimal,standard,extended}.template.md` (autoSelect 정합).
- 4 phase templates 메인 본문 + `ideation.template.md` 본문 (v0.57 inject 블록 외 부분).
- `main-md.template.md` (C-Level main.md 5섹션 인덱스 정본).
- `mcp-server.template.json`.
- `templates/{alignment,biz,core,how,what,why}/` 36 파일 — 전수 조사 결과 모두 active (CEO/CPO/CTO/CSO/CBO/COO sub-agent artifact 또는 prereq). alignment/ 4 파일은 `lib/auto-judge.js` enforcement 미구현 상태이지만 Sprint 14 후속 의도된 보류 (별도 cleanup PR 영역).

### Rollback

- 단일 commit: `git revert <sha>` 한 줄로 전체 회귀.
- 개별 파일: `git checkout <pre-sha> -- templates/{finance,ops,subdoc}.template.md scripts/patch-phase-templates-subdoc.js`.

## [0.65.1] - 2026-05-07 — v0.65.0 약속과 코드 정렬 (frontmatter v2.1 enforcement / autoSelect helper / CP-G 일원화)

`align-v065-promises-to-code` 후속 패치. PR #34 (v0.65.0) 머지 후 리뷰에서 "약속 ↔ enforcement" 미정렬 5건 발견 → 5/5 수정.

### Fixed

- **doc-validator frontmatter v2.1 정렬** (`scripts/doc-validator.js`)
  - `REQUIRED` 8 필드 → 4 필드 (`owner / artifact / phase / feature`). `vais.config.json > workflow.frontmatterMinimal.required` 동적 로드 — config 변경만으로 strict ↔ minimal 토글.
  - `agent / generated / summary` 누락은 검사 스킵 (autoHydrate 대상). 8 필드 v0.64 산출물 backward-compat 유지.
  - `owner` 누락 시 W-OWN-01 (warn 유지, coexistence 검증과 코드 통합), 나머지 누락은 W-FRONT-01 (warn).
  - 라벨 v2.0 → v2.1.

### Added

- **`scripts/auto-select-template.js`** — Plan template 자동 선택 휴리스틱 (CTO knowledge spec 박제).
  - 입력: `git status` 변경 surface count + top-level domain 분포 + `docs/{feature}/03-do/main.md` PRD 8 섹션 카운트.
  - 출력: `{ template, templateFile, surface, domains, prd, confidence, reason, fallbackCp }` (JSON or human).
  - 룰: 1-2 파일+단일 도메인+PRD ≥ partial → stub / 1-2+단일+missing → minimal / 3-10+1~3 도메인 → standard / PRD missing+다중 도메인 → extended / `confidence < 0.6` 시 `fallbackCp=true` (CP-1 발동).
  - CLI: `node scripts/auto-select-template.js [--feature=<name>] [--json]`.

### Changed

- **CP-G{N} 정의 단일화** (`agents/_shared/checkpoint-policy.md` + `agents/cto/knowledge/gate-system.md`)
  - 정본 = `checkpoint-policy.md`. CTO 매트릭스 행에 CP-G{N} 명시 (lean: 자동 통과 + outro / strict: 발동) + Gate 1~4 자동 통과 조건 표 박제.
  - `gate-system.md` 는 CP-G 발동·자동통과 정책 → checkpoint-policy 참조로 단일화. Gate 별 체크리스트와 메트릭(`matchRate` / `criticalIssueCount`) 상세만 유지.
- **Knowledge cross-reference 컨벤션** (`agents/_shared/work-rules.md` 신규 섹션)
  - 다른 C-Level knowledge 참조 시 항상 풀 prefix `agents/{owner}/knowledge/{file}.md` 의무화. owner 자명하지 않은 경우 `(owner: cpo)` 짧은 주석.
  - `agents/cto/cto.md` 의 cross-owner ref (`prd-eight-sections.md` → `agents/cpo/knowledge/prd-eight-sections.md`) + 자기 owner ref (`cto/knowledge/...` → `agents/cto/knowledge/...`) 풀 prefix 적용.
- **버전 동기화**: package.json / vais.config.json / .claude-plugin/plugin.json / .claude-plugin/marketplace.json — 0.65.0 → 0.65.1.

### Verification

- `node scripts/vais-validate-plugin.js`: 0 errors / 0 warnings (15 info, v0.65.0 동일).
- `node scripts/patch-clevel-guard.js --dry-run`: 6/6 동일 버전 스킵 (idempotent).
- `node scripts/patch-subdoc-block.js --dry-run`: 45/45 동일 버전 스킵 (idempotent).
- doc-validator unit smoke: 4-field artifact = 0 warning ✓ / owner 누락 → W-OWN-01 ✓ / 8-field legacy = 0 warning ✓ / config strict override → 7-field 모드 동작 ✓.
- auto-select-template smoke: 현재 working tree 6 파일 변경 + 2 도메인 + PRD missing → `extended` 추천 (confidence 0.8) ✓.

### Rollback

- `scripts/doc-validator.js`: `git revert` 단일 파일.
- `scripts/auto-select-template.js`: `git rm` (다른 코드 의존 없음).
- 매트릭스/컨벤션 문서 변경: `git revert` 4 .md 파일.

## [0.65.0] - 2026-05-07 — PO 워크플로우 경량화 (Quiet by Default / Wisdom Split / Anti-Boilerplate)

`optimize-po-workflow` 피처. PO 가 호소한 "너무 많은 과정 + 템플릿 채우기 강박 + 토큰 소비" 문제 해결. C-Level 도메인 지식은 무손실 보존하면서 워크플로우 무게 -50~55% 절감 목표.

### 변경 전략 (Three Knobs)

- **K1. Quiet by Default**: CP 6~10회 → 1~2회. PRD missing 또는 QA Critical 일 때만 발동. `vais.config.json > workflow.checkpointPolicy.mode = "lean"` (기본). `standard`/`strict` 토글 가능.
- **K2. Wisdom Split**: 6 C-Level 메인 .md 평균 410줄 → 135줄 (-67%). 도메인 지식 19개 MD 로 분리하여 `agents/{c-level}/knowledge/` 디렉토리 lazy-load. 메인은 thin orchestrator + Knowledge Index.
- **K3. Anti-Boilerplate**: plan-extended 헤딩 52→22 (-57%). `plan-stub.template.md` 신규 (20줄, autoSelect 기본). frontmatter 8→4 필수 필드. `clevel-main-guard.md` 70줄 inject → 8줄 summary (canonical full 보존).

### Added

- `agents/{ceo,cpo,cto,cso,cbo,coo}/knowledge/` — 19개 도메인 지식 MD (CEO 2 + CPO 3 + CTO 5 + CSO 3 + CBO 3 + COO 3). lazy-load, 정보 손실 0.
  - CTO: modification-chaining / interface-contract-schema / gate-system / data-analysis / handoff-routing
  - CSO: owasp-top10-checklist / threat-model-template / compliance-rubric
  - CPO: prd-eight-sections / opportunity-solution-tree / jtbd-6-part
  - CEO: seven-dimension-routing / absorb-rubric
  - CBO: unit-economics-formulas / pricing-tier-design / gtm-funnel
  - COO: cicd-four-stages / deployment-strategies / runbook-template
- `agents/_shared/checkpoint-policy.md` — 통합 CP 정책 (lean/standard/strict mode 매트릭스)
- `agents/_shared/work-rules.md` — 공통 작업 원칙 (push 규칙, Plan ≠ Do, 위임 vs 직접 작성)
- `agents/_shared/outro-format.md` — 자동 진행 outro + CP 발동 outro 포맷
- `agents/_shared/clevel-main-guard.full.md` — v2.0 canonical full 보존 (위반 의심 시 read)
- `templates/plan-stub.template.md` — 20줄 stub 템플릿 (autoSelect lean 결과)
- `vais.config.json` 신규 키:
  - `workflow.checkpointPolicy` (mode: lean/standard/strict + confirmOn/silentOn 트리거)
  - `workflow.template.autoSelect = true` (변경 surface 휴리스틱 기반 minimal/standard/extended 자동 선택)
  - `workflow.frontmatterMinimal` (required 4 + autoHydrate + optional)
  - `cSuite.knowledgePath = "agents/{role}/knowledge/"` (lazy-load 표준 경로)

### Changed

- **6 C-Level 메인 .md** (`agents/{c-level}/{c-level}.md`) — version 2.0.0 → 2.1.0. 평균 410줄 → 135줄 (-67%). 본문에서 분리:
  - common-rules / checkpoint-rules 상세 → `_shared/checkpoint-policy.md` 참조 1줄
  - work-rules → `_shared/work-rules.md` 참조 1줄
  - common-outro → `_shared/outro-format.md` 참조 1줄
  - clevel-main-guard inject 70줄 → 8줄 summary (v2.1)
  - 도메인 지식 → `Knowledge Index` 섹션이 knowledge/ 경로 명시
- **`agents/_shared/clevel-main-guard.md`** v2.0 → v2.1 (67줄 → 14줄 8줄 요약본). canonical full = `clevel-main-guard.full.md`.
- **`agents/_shared/subdoc-guard.md`** v2.0 → v2.1. frontmatter 8 필드 → **4 필수** (owner/artifact/phase/feature) + 4 optional (agent/generated/source/summary, auto-hydrate). 기존 8필드 산출물 backward-compat (W-FRONT-01 = info severity).
- **`templates/plan-extended.template.md`** 350줄 → ~210줄. **삭제 섹션**: 0.5 MVP 범위 / 0.6 경쟁 분석 / 7.1 UI 라이브러리 7개 옵션 / 8 화면 목록 / 9 일정 / Topic Documents (v0.57 잔재) / Scratchpads (v0.57 잔재). 헤딩 52 → 22 (-57%).
- **`vais.config.json`** 변경 값:
  - `gapAnalysis.maxIterations: 5 → 2` (무한루프 차단)
  - `gapAnalysis.autoIterate: true → "escalate-on-fail"` (1회 실패 시 자동, 2회 실패 시 CP-Q)
  - `pipeline.reviewLoops.cso-cto.maxIterations: 3 → 2`
  - `pipeline.finalReview.maxIterations: 2 → 1`
  - `gates.cto.plan.requirePrd: "ask" → "smart"` (missing 만 CP-0, partial 자동 강행)
- **`scripts/patch-subdoc-block.js`** 적용 (45 sub-agent body 에 v2.1 subdoc-guard 일괄 재주입). idempotent — `--dry-run` 동일 버전 스킵.
- **`CLAUDE.md` Mandatory Rules 14, 15** 압축 (v2.0 → v2.1, 정본 참조 명시) + Rule 16 신규 (PO 워크플로우 경량화 v0.65)
- **`AGENTS.md`** v2.1 동기화 (Cursor/Copilot 호환 7번/8번 + 9번 신규)
- **버전 동기화**: package.json / vais.config.json / .claude-plugin/plugin.json / .claude-plugin/marketplace.json — 모두 0.65.0

### Effect (추정)

- **PO 클릭**: 한 피처당 6~10회 → 1~2회 (-80%)
- **토큰**: 한 피처당 28k → ~13k (-50~55%, 골든 피처 측정 예정)
- **6 C-Level 메인 합계**: 2,400줄 → 811줄 (-66%, 측정 완료)
- **plan-extended 헤딩**: 52 → 22 (-57%)
- **frontmatter 필수 필드**: 8 → 4 (50% 감소)
- **정보 손실**: 0 (도메인 지식 모두 knowledge/ 보존, full canonical clevel-main-guard.full.md 보존)

### Verification

- `node scripts/vais-validate-plugin.js`: 0 errors / 0 warnings (15 info)
- `node scripts/patch-clevel-guard.js --dry-run`: 6/6 동일 버전 스킵 (idempotent)
- `node scripts/patch-subdoc-block.js`: 45/45 v2.0→v2.1 교체 완료
- 6 C-Level 메인 wc -l: 811 lines total (ceo 163 / cpo 119 / cto 152 / cso 143 / cbo 127 / coo 107)

### Rollback

각 phase 독립 revertable:
- Phase 1 (config): `git revert` vais.config.json + 4개 manifest version
- Phase 2 (boilerplate/knowledge): `git revert` agents/_shared/* + agents/{c-level}/* + agents/{c-level}/knowledge/
- Phase 3 (templates): `git revert` templates/plan-* + agents/_shared/subdoc-guard.md
- 즉시 회귀: `vais.config.json > workflow.checkpointPolicy.mode = "strict"` 토글 (코드 변경 없이 v0.64 동작)

### 보존 자산 (PO 합의)

도메인 지식 무손실 보존 — `agents/{c-level}/knowledge/` 로 격납만 됐을 뿐 삭제·요약·압축 X:
- OWASP Top 10 체크리스트 (CSO)
- 수정 체이닝 매트릭스 + Interface Contract 스키마 (CTO)
- PRD 8 섹션 + Opportunity Solution Tree + JTBD 6-Part (CPO)
- 7 차원 동적 라우팅 (CEO, 정본 `lib/ceo-algorithm.js`)
- Unit Economics 공식 + Pricing Tier + GTM Funnel (CBO)
- CI/CD 4단계 + Deployment Strategies + Runbook (COO)

## [0.64.1] - 2026-05-03 — 단일 namespace 정리 ("v2.0 모델" 라벨 제거)

`unify-version-namespace` 피처 PDCA 5/5 완료 (ideation 생략). 아키텍처 라벨 "v2.0 모델" / "v2.0+" / "v2.x" 등을 사용자 노출 영역에서 일괄 제거하여 plugin semver `0.64.x` 단일 namespace 로 통일. 내부 component-local 블록 마커 (subdoc-guard v2.0, clevel-main-guard v2.0, main-md template v2.0) 는 patch 스크립트 의존성 + HTML 주석 (사용자 비노출) 으로 의도된 분리 유지. Breaking change 0.

### Changed

- **68 파일 / 125 라인 정리** — agent description / template 헤더 / skill phase router / 진입 가이드 (CLAUDE/ONBOARDING/AGENTS) / 코드 코멘트 / `vais.config.json` `_v2_*` → `_routing_comment`/`_legacy_was_*` rename. 임시 Node 스크립트 1회 실행 후 삭제.
- **블록 마커 보존**: subdoc-guard v2.0 (46) + clevel-main-guard v2.0 (7) + main-md template v2.0 (1) = **54건 KEEP** (component-local 버전, 사용자 비노출).
- **historical docs**: `docs/simplify-non-cto-workflow/`, `docs/ceo-judgment*/`, `CHANGELOG.md` 변경 0 (시점의 진실 보존).

### Verification

- doc-validator: passed (`unify-version-namespace` 7 artifact frontmatter 통과)
- vais-validate-plugin: 0 errors / 0 warnings
- patch idempotency: `patch-subdoc-block.js --dry-run` → 동일 버전 스킵 45/45
- auto-judge CTO: PASS (matchRate 100%, criticalIssueCount 0)

## [0.64.0] - 2026-05-03 — v2.0 통합 모델 전환 완료 (4 Primary + 2 Secondary, sub-agent 직접 박제, F-1 fix)

`simplify-non-cto-workflow` 피처 PDCA 6/6 완료 (74 파일 변경, 26 artifact 박제). v0.63.0 의 v2.0 도입 작업을 마무리: patch 스크립트 적용 (45 sub-agent + 6 C-Level body inject), C-Level/Skill/lib/진입가이드 갱신, templates v2.0 헤더, marketplace.json description v2.0, F-1 validator bug fix. doc-validator passed (16 artifact frontmatter), auto-judge CTO PASS (matchRate 93%, criticalIssueCount 0), vais-validate-plugin 0 errors / 0 warnings. Breaking change 0건.

### Added

- `lib/status.js` — v2.0 helpers: `getMandatoryPhases(role)` (CTO=plan/design/do/qa, CEO=ideation, 그 외 빈 배열), `isPrimaryRole(role)`, `isSecondaryRole(role)`. `vais.config.json > cSuite.primary/secondary` 참조.
- `docs/simplify-non-cto-workflow/` — PDCA 6 phase 26 artifact (ideation 1 + plan 10 + design 7 + do 1 + qa 3 + report 4). 모든 artifact frontmatter 8 필드 표준 (owner/agent/artifact/phase/feature/source/generated/summary).

### Changed

- **v2.0 patch 스크립트 적용** (51 파일 inline 갱신): `scripts/patch-subdoc-block.js` → 45 sub-agent body 에 `subdoc-guard v2.0` inject (10 신규 + 35 v0.x→v2.0 교체). `scripts/patch-clevel-guard.js` → 6 C-Level body 에 `clevel-main-guard v2.0` inject (전체 교체).
- **6 C-Level agent.md** (`agents/{ceo,cpo,cto,cso,cbo,coo}/{c-level}.md`): frontmatter `version: 0.50.0 → 2.0.0`, 옛 v0.57 `<!-- @refactor:begin subdoc-index -->` 블록 일괄 제거 (총 -280 lines, `_tmp/` / "Topic Documents" / "Scratchpads" / "큐레이션 기록" 등 v2.0 inject 와 충돌하던 본문). CEO description v2.0 (`lib/ceo-algorithm.js` 참조), CBO/COO description "Secondary, 명시 호출만" 명시.
- **6 skill phase router** (`skills/vais/phases/{c-level}.md`): version 2.0 + description 갱신 (CTO Primary mandatory PDCA / CPO·CSO Primary CEO 활성 phase / CBO·COO Secondary 명시 호출). COO mandatory phase 경고 제거.
- **6 templates v2.0 헤더**: `templates/{plan-{minimal,standard,extended},design,do,qa,report}.template.md` → "CTO 전용 mandatory PDCA" / "main.md = 인덱스만" 안내 추가, size budget refuse → warn 강등 명시.
- **`.claude-plugin/marketplace.json`**: metadata.description + plugin description v2.0 (4 Primary + 2 Secondary, CEO 7 차원, sub-agent 직접 박제, AskUserQuestion 클릭).
- **`ONBOARDING.md`** + **`AGENTS.md`** v2.0 동기화 — "What This Is" 4 Primary + 2 Secondary, 워크플로우 시나리오 갱신.
- **`scripts/cp-guard.js`** — v2.0 호환 정책 코멘트 (4 Primary + 2 Secondary 동일 강제, soft enforcement 유지).

### Deprecated

- `templates/subdoc.template.md` — v0.57 `_tmp/{slug}.md` scratchpad 모델의 흔적. v2.0 sub-agent 직접 박제 모델로 대체. DEPRECATED 헤더 + `REMOVE-IN: v2.1` 명시. backwards-compat 만 유지.

### Fixed

- **F-1**: `scripts/vais-validate-plugin.js` 가 `.mcp.json` 의 `_comment` / `mcpServers` 키를 server 로 오인식하여 2 errors 발생하던 bug 해결. `mcpServers` nested 구조 우선 탐지 + `_` 시작 메타 필드 스킵.

## [0.63.0] - 2026-05-02 — v2.0 모델 도입 시작 (CEO 7 차원 + sub-agent 직접 박제 + AskUserQuestion UX)

`ceo-judgment-strengthening` 피처 (WIP, 11/35 파일). v2.0 통합 모델 spec 박제 + 핵심 정본/모듈/정책/validator 적용. patch 스크립트 실행 (37 sub-agent + 6 C-Level inline 갱신) + 단계 5~6 (C-Level/Skill/lib/진입가이드) 다음 commit.

### Added

- `lib/ceo-algorithm.js` — CEO 7 차원 체크리스트 (보안/컴플라이언스/UX/데이터모델/외부통신/성능/제품정의) + buildArtifactPlan + analyzeCEO entry. smoke test 통과.
- `templates/main-md.template.md` — 5 섹션 표준 (Executive / Decision Record / Artifacts / CEO 판단 근거 / Next Phase). C-Level 이 phase main.md 작성 시 인덱스 자동 채움.
- `scripts/doc-validator.js` `validateArtifactFrontmatter()` 신규 (W-FRONT-00~05). artifact MD 의 frontmatter 8 필드 (owner/agent/artifact/phase/feature/source/generated/summary) 검증.
- `vais.config.json > workflow.phaseArtifactMapping` (신규) — CEO 알고리즘의 phase ↔ artifact 활성화 기본 매핑.
- `vais.config.json > cSuite.primary/secondary + autoRouting` — 4 primary (CEO/CPO/CTO/CSO) + 2 secondary (CBO/COO 명시 호출만).
- `docs/simplify-non-cto-workflow/` 17 phase 산출물 (ideation v2.4 + plan 9 + design 7 + do 단계 1~3 진행 로그).

### Changed

- `agents/_shared/subdoc-guard.md` v0.58.4 → **v2.0** (100% 재작성). `_tmp` 폐기, 큐레이션 폐기, sub-agent 가 `docs/{feature}/{phase}/{artifact}.md` 직접 박제. frontmatter 8 필드 표준.
- `agents/_shared/clevel-main-guard.md` v0.58.4 → **v2.0** (50% 단순화). main.md = 인덱스만, Topic Documents → Artifacts 표, Size budget refuse → warn.
- `agents/_shared/ideation-guard.md` → **v2.0** (30% 갱신). CEO 7 차원 알고리즘 자동 적용 + AskUserQuestion 클릭 인터페이스 + CBO/COO 명시 호출 정책.
- `CLAUDE.md` Mandatory Rules #2/#3/#9/#11/#13/#14/#15 갱신 — CTO 만 mandatory PDCA / sub-agent 직접 박제 / AskUserQuestion 클릭 / 4 primary + 2 secondary.
- `vais.config.json` 정책 enforcement 완화 — `mainMdMaxLinesAction: refuse → warn`, `scopeContractPolicy.enforcement: fail → warn`, `subDocPolicy.requireCurationRecord: true → false`, `scratchpadPreserve: true → false`.
- `scripts/auto-judge.js` `judgeCPO` v2.0 분기 (`01-plan/prd.md` 우선 검증) + `judgeAll` primary 만 자동 판정.
- `.claude-plugin/plugin.json` description — "코드 개발 도우미. 4 Primary + 2 Secondary 명시 호출" 정체성 명시.

### Deprecated

- `_tmp/` scratchpad 모델 (v0.57+) — `subDocPolicy.scratchpadPreserve: false` 로 비활성. `legacyV1.enabled` 옵트아웃 가능.
- 큐레이션 기록 섹션 (✅/❌/✓) — `requireCurationRecord: false`.
- `topicPresets` (v0.58) — `phaseArtifactMapping` 으로 대체. 옛 키 deprecated 표시 보존.

### Notes

- WIP commit — 11/35 파일. 단계 4 (patch 스크립트 실행 — 37 sub-agent + 6 C-Level inline 일괄 갱신) + 단계 5 (6 C-Level + 7 skill md) + 단계 6 (lib/status / ONBOARDING / AGENTS) 다음 commit.
- 외부 사용자 호환: 옛 spec inline 주입 본문이 sub-agent md 에 그대로 → 패치 실행 전까지 옛 모델 동작 (안전 마이그레이션).
- 본 피처 자체가 v2.0 모델 자기 적용 — main.md = 인덱스 (145줄), artifact MD 분리 (16개), frontmatter 8 필드 모두 통과.

---

## [0.62.2] - 2026-05-02 — docs/ 정리 (이전 작업의 잘못된 git restore 정정)

직전 commit (`679960c`) 에서 working tree 의 빈 docs/ 상태를 잘못 진단해 `git restore docs/` 로 복구한 것을 정정. 사용자가 의도적으로 비운 상태였음 — 본 commit 으로 모든 `docs/{feature}/` 폴더 (이전 작업 4개 + 본 세션 결과물 2개) 제거.

### Removed

- `docs/clevel-doc-coexistence/`
- `docs/design-system-mcp-activation/`
- `docs/plan-scope-contract/`
- `docs/subagent-architecture-rethink/`
- `docs/mui-design-system-import/`
- `docs/legacy-prune-and-agent-onboarding/`

### Notes

- 진단 미스 — 사용자 의도(working tree 비우기)를 "누락" 으로 오해. 향후 빈/삭제 working tree 발견 시 자동 git restore 금지, 사용자 의도 확인 우선.

---

## [0.62.1] - 2026-05-02 — Legacy prune + ONBOARDING.md 신규로 진입점 정리

`legacy-prune-and-agent-onboarding` 피처 (6/6 phase). 처음 본 AI/사람이 5분 안에 repo 구조를 파악하도록 진입점을 명확화하고, v0.59에서 deprecated 처리된 `release-engineer` alias 와 과거 plan 가이드를 정리.

### Added

- `ONBOARDING.md` (135줄, 신규) — 5분 진입 가이드. 5섹션 (What / Quick Start / Architecture(Mermaid) / 진입점 표 / Next Steps). Mermaid 의존 그래프 (9 노드 + ~12 엣지) 포함.
- 4 진입점 (CLAUDE.md / AGENTS.md / ONBOARDING.md / SKILL.md) 상단에 "이 파일의 책임" 1줄 명시 — 어디 봐야 하는지 1초에 판별

### Changed

- `CLAUDE.md` — 상단 책임 1줄 + Project Structure 갱신 (sub-agent 38→37, design-system/ 추가, ONBOARDING.md 추가, catalog.json 자동 생성 명시, COO sub-agent 목록을 5 분해 sub-agent 로 갱신)
- `AGENTS.md` — 상단 책임 1줄 (Cursor/Copilot 호환 명시 + ONBOARDING.md 안내)
- `skills/vais/SKILL.md` — frontmatter 위 책임 주석 2줄
- `README.md` — 버전 표기 0.61.1 → 0.62.1 (이전 잔존 정리), npm test 라인 단순화
- `vais.config.json` — `cSuite.coo.subAgents` 에서 `release-engineer` 제거

### Removed

- `agents/coo/release-engineer.md` — v0.59 에서 5 분해된 deprecated alias. removal_target=v0.60 도달 (현재 v0.62.1 — 늦었지만 정리)
- `guide/v050_plan/`, `guide/v054/`, `guide/v057/`, `guide/*.md` (~34 파일, ~11,000 줄) — 과거 sprint plan 문서. 작업 완료된 plan 들 — repo 부피 정리

### Documentation

- `docs/legacy-prune-and-agent-onboarding/` 6 phase 산출물 (ideation / plan / design / do / qa / report)

### Notes

- 본 릴리즈는 cleanup + 진입점 정비 — 새 코드 기능 없음 (patch bump)
- 후속 피처 후보: `agent-frontmatter-unification` / `agent-volume-reduction` (clevel-main-guard 외부화) / `auto-dependency-graph` / `catalog-auto-refresh-audit`

---

## [0.62.0] - 2026-05-02 — MUI v6 카탈로그 박제 + ui-designer 자동 선택 통합

`mui-design-system-import` 피처 (6/6 phase). MUI Material UI v6.5.0 디자인 시스템을 분석하여 사람·agent 가 읽는 MD 카탈로그로 박제. ui-designer agent 가 design phase 시작 시 등록 DS 를 자동 선택하도록 통합 (medium 강화).

### Added

- `scripts/import-mui-design-system.js` + `scripts/import-mui-helpers/` (8 helpers — env / fetch-figma / fetch-mui / normalize / resolve / emit / components-data) — Figma REST API + MUI npm createTheme cross-check 기반 4-stage 멱등 파이프라인
- `design-system/INDEX.md` + `design-system/mui/` (28 파일 — MASTER + tokens 5 + components 19 + lockfile + CHANGELOG) — MD 카탈로그 박제 산출물
- `.env.example` — Figma PAT + file key 환경변수 템플릿
- `agents/cto/ui-designer.md` v1.3.0 섹션 — design phase 시작 시 INDEX.md 자동 검사 + 등록 DS 1개=자동 / 2개+=AskUserQuestion 절차

### Changed

- `agents/cto/ui-designer.md` — 디자인 시스템 카탈로그 참조 안내 (v1.2.0 light) + DS 자동 선택 절차 (v1.3.0 medium) 추가
- `package.json` devDependencies — `@mui/material@^6.1.7` + `@emotion/react`/`styled` + `react` (createTheme 호출용 peer dep)
- `.gitignore` — `design-system/` 차단 해제 (본 피처가 박제하는 카탈로그를 git 추적 대상으로 전환)

### Documentation

- `docs/mui-design-system-import/` 12 phase 산출물 (ideation v1.1 / plan v2.0 4 docs / design v2.0 4 docs / do / qa v1.1 / report v1.1) — 사용자 의도 재확인 정정 (v1.x → v2.0) 사례 박제

### Notes

- Figma free-tier 에서 Variables API 미동작 (Enterprise 전용) — 본 피처는 MUI npm cross-check 로 fallback 동작 확인
- 런타임 통합 풀 세트 (hook/MCP adapter/router) 는 v2.0 에서 의식적으로 제외 - 후속 피처 `design-system-runtime-integration` 후보로 이관

---

## [0.61.1] - 2026-04-26 — Python minimum 3.10 -> 3.8 + F-2 manual smoke 성공

v0.61.0 의 CTO QA 단계에서 발견된 **Critical C-1** 해소. vendor 실측 (`vendor/ui-ux-pro-max/scripts/search.py` = f-string only, Python 3.6+) 대비 잠정값 3.10 이 너무 높아 본인 환경 Python 3.9 dogfooding fail. 보수적으로 3.8 minimum 으로 조정 (vendor 실측은 3.6+ 이지만 macOS Big Sur+ 표준 호환).

### Changed

- `lib/mcp-validator.js > MIN_PYTHON_MINOR` = `10` → **`8`**
- `tests/integration/mcp-validator.test.js`:
  - TC-3: "Python 3.9 → version-too-low" → **"Python 3.7 → version-too-low (3.8 minimum)"**
  - TC-3b 추가: "Python 3.9 → ok (3.8 minimum 통과)"
- `README.md` Quick Start#Requirements: Python ≥ 3.10 → **≥ 3.8**
- `CLAUDE.md` 의존성 절: 3.10 → 3.8 + 비고 추가 ("vendor 실측 = f-string only 이지만 보수적으로 3.8")

### Added

- `.gitignore`: `design-system/` 추가 (사용자 피처별 token 영속화 폴더 — repo commit X)

### Fixed (Critical resolution)

- **C-1**: dogfooding fail (본인 환경 Python 3.9 → Hard fail 발동). 3.8 minimum 변경으로 본인 환경 통과 확인 (`validateEnvironment() === { ok: true, pythonVersion: '3.9' }`)

### F-2 manual smoke 성공

```bash
$ node -e "const v = require('./lib/mcp-validator'); console.log(v.runGenerate('test-mcp-feature'))"
{ ok: true, masterPath: '.../design-system/test-mcp-feature/MASTER.md' }

$ head design-system/test-mcp-feature/MASTER.md
# Design System Master File
**Project:** test-mcp-feature
**Generated:** 2026-04-26 22:28:31
**Category:** Automotive/Car Dealership
[Color Palette + Typography + ... 정상 출력]
```

→ 실 vendor python subprocess 호출 + MASTER.md 영속화 + 정상 BM25 결과 확인.

### QA Gate

- 수정 전: matchRate 91.7%, Critical 1 → **gate verdict = retry**
- 수정 후: matchRate **100%**, Critical **0** → **gate verdict = pass** ✅

### Testing

- `node --test tests/integration/mcp-{validator,migration}.test.js` — 17 → **18 pass** (+TC-3b)
- 전체 `npm test` — 280 → 281 pass (skip 3, fail 0)
- F-2 manual smoke — 본인 환경 Python 3.9 + vendor 데이터 → MASTER.md 생성 성공

## [0.61.0] - 2026-04-26 — design-system MCP 활성화 (default ON, Hard fail 정책)

v0.48 ~ v0.60.0 12 minor 미루어온 design-system MCP 활성화 약속 이행. ui-designer 가 design phase 진입 시 ui-ux-pro-max MCP 를 자동 호출하여 design token (`design-system/{feature}/MASTER.md`) 을 영속화. Profile gate v0.60.0 패턴 답습 — OSS 사용자 default ON, 명시적 false 만 opt-out. Python3 / vendor 미설치 시 Hard fail (graceful skip 거부) — 사일런트 품질 저하 회피.

### Added

- **`lib/mcp-validator.js`** (162 LOC, 5 export) — `isMcpEnabled` / `validateEnvironment` / `runGenerate` / `buildErrorMessage` / `hasMasterDoc` API. Profile gate 와 동일 fallback 패턴 (config 키 누락 시 true)
- **`hooks/design-mcp-trigger.js`** (107 LOC) — PreToolUse Agent matcher 훅. ui-designer 진입 + activeFeature.currentPhase === "design" 매칭 시 검증 + MASTER.md idempotency + generate 자동 호출
- **`mcp/design-system-server-runner.js`** (188 LOC, observation-D1) — Claude Code MCP server (stdio JSON-RPC 2.0) wrapping `mcp/design-system-server.json` 의 3 tool (`design_search` / `design_system_generate` / `design_stack_search`). SDK 미사용 raw JSON-RPC 구현
- **`.mcp.json`** (project root) + `.claude-plugin/plugin.json > mcpServers` 양쪽 등록 (dev + 배포 자동 인식)
- **신규 17 통합 테스트** — `tests/integration/mcp-validator.test.js` (TC-1~TC-6 + 3 추가) + `tests/integration/mcp-migration.test.js` (TC-A~TC-H). Module._load mock 으로 fs/child_process/paths 격리
- **신규 의존성 없음** — Node.js 표준 lib 만 사용 (readline, child_process). Python3 ≥ 3.10 은 vendor/ui-ux-pro-max 의 runtime 의존 (MCP 활성 시 Hard fail 검증)
- 새 피처 산출물 `docs/design-system-mcp-activation/` (00-ideation + 01-plan + 02-design + 03-do, 4 main + 3 topic = 7 docs)

### Changed

- **`vais.config.json > orchestration.mcp.enabled`** = `true` (기본 ON, v0.61.0+). 키 누락 시 fallback 도 true (`lib/mcp-validator.js`)
- **`agents/cto/ui-designer.md`** — `tools` 에 `mcp__vais-design-system__design_search` + `design_system_generate` 추가. description 정정: "Consumes design tokens generated by UI/UX Pro Max" → **"Auto-generates design tokens via MCP and consumes"** (D-13, 호출 주체 명시)
- **`agents/cto/frontend-engineer.md`** — `tools` 에 `mcp__vais-design-system__design_stack_search` 추가 (do phase 구현 직전 가이드)
- **`hooks/hooks.json`** — PreToolUse 에 Agent matcher → `design-mcp-trigger.js` 등록 (timeout 30s — vendor Python subprocess 여유)
- **`README.md`** — Quick Start#Requirements 신설, Python3 ≥ 3.10 의존 + Hard fail 안내 + opt-out 가이드
- **`CLAUDE.md`** — 의존성 절 신설 (Node.js / Python3) + `vais.config.json > orchestration.mcp.enabled` 설명

### Why (전환 사유)

- v0.48 부터 mcp/design-system-server.json 스펙 + vendor/ui-ux-pro-max 데이터 + ui-designer.md "Consumes design tokens" description 모두 있었으나 MCP 자체가 비활성 (mcp.enabled=false, .mcp.json 없음, agent tool 권한 없음, plugin.json 등록 없음) → ui-designer 가 token 없이 디자인하거나 사용자 수동 호출 필요
- 12 minor 미뤄온 사유 = 우선순위 (다른 곳이 바빠서). 기술적/품질적 blocker 없음
- v0.60.0 Profile gate ON 결정과 같은 패턴 — sub-agent / mcp 서버 / 템플릿이 모두 갖춰진 시점에서 default 활용이 정석
- Hard fail 채택: graceful skip 은 사일런트 품질 저하 (token 없이 design 진행) 유발. 명시적 안내 + opt-out 경로 보장이 더 친절

### Migration

- 신규 install: 자동 ON (Python3 ≥ 3.10 필수)
- 기존 v0.60.0 사용자 (mcp 키 없음): fallback 도 true 로 자동 ON
- 기존 사용자 (`mcp.enabled: false` 명시): opt-out 존중, 수동 true 변경 시 활성
- opt-out: `vais.config.json > orchestration.mcp.enabled: false`

### Decision Record

- D-1 ~ D-4 (ideation, ceo): scope/value/trigger/fallback 4 결정
- D-5 ~ D-13 (plan, cto): tool 권한 분배 / 호출 시점 / idempotency / Python 버전 / vendor 검증 / 마이그 / 안내 / 테스트 / description 정정
- D-D1 ~ D-D7 (design, cto): Architecture C.Pragmatic / .mcp.json 위치 / hook 등록 / API 시그니처 / 매칭 조건 / MASTER.md 경로 / 에러 전파
- D-IM-01 ~ D-IM-04 (do, cto): hook timeout 30s / readline JSON-RPC / 입력 검증 중복 (defense in depth) / .mcp.json + plugin.json 양쪽 등록
- 총 **24 결정** 누적 (4 + 9 + 7 + 4)

### Testing

- `npm test` — 263 → **280 pass** (+17 신규), fail 0, skip 3
- `node --test tests/integration/mcp-{validator,migration}.test.js` — 17/17 pass
- `node scripts/vais-validate-plugin.js` — vais-code@0.61.0 정상, MCP 서버 인식

### Follow-up (qa phase 검증 필요)

- F-1: Python 3.10 minimum 실 검증 (`vendor/ui-ux-pro-max/scripts/search.py` 의존 측정)
- F-2: manual smoke (실 design phase 호출 → MASTER.md 생성 확인)
- F-3: `.mcp.json` + `plugin.json > mcpServers` 양쪽 등록 충돌 여부
- F-4: activeFeature 가 status.json 에 없을 때 동작 확인

## [0.60.0] - 2026-04-26 — Profile Gate 기본값 OFF -> ON 전환 (GA 도달)

v0.59.0 에서 도입된 F1 Project Profile 게이트가 Sprint 7~14 GA 로드맵 완주(sub-agent frontmatter 47/58 마이그레이션 + 신규 sub-agent 10개 + 50+ 템플릿)에 따라 default 활성화. 명시적 `false` 설정만 OFF 유지(opt-out 가능). v0.59.0 출시 당시 R6(기존 워크플로우 작동 중단) 리스크 완화를 위해 OFF 였던 안전장치를, sub-agent 자체의 마이그레이션이 끝난 시점에서 해제.

### Changed

- `lib/project-profile.js > isProfileGateEnabled()` — fallback default `false` → **`true`**. config 키 누락 또는 예외 발생 시에도 게이트 ON으로 동작 (기존 사용자가 구버전 vais.config.json 유지해도 자동 활성화)
- `vais.config.json > orchestration.profileGateEnabled` — `false` → **`true`**. description 갱신: "기본 OFF, Sprint 1~3 안전 배포" → "기본 ON, GA 이후. 명시적 false 만 opt-out"

### Why

- Sprint 7~14 진행 중 sub-agent 자체가 대규모 변경됨: 34개에 `canon_source` + `execution.policy` frontmatter 추가 (Sprint 9), 신규 sub-agent 10개 (Sprint 7), release-engineer 5분해, 템플릿 30+
- flag OFF 상태에서는 새 frontmatter (`execution.policy`)가 활용되지 않아 마이그레이션 결과 낭비
- 263개 테스트 100% pass + 8개 통합 테스트 (T-01~T-07 + TV-01~TV-08) 통과로 안정성 확인
- 명시적 opt-out 경로 보장 (config에 `false` 명시 시 기존 v0.58.x 동작 그대로 유지)

### Migration

- 신규 install: 자동 ON (별도 조치 없음)
- 기존 사용자 (vais.config.json 미수정): fallback 도 true 로 변경되어 자동 ON
- opt-out 원할 시: `vais.config.json > orchestration.profileGateEnabled: false` 명시
- sub-agent .md / lib / scripts / templates 변경 없음 (행동 변경은 Profile gate 분기 1곳뿐)

### Maintenance

- `.gitignore` — `docs/training/` 항목 제거 (실 사용 없음)

## [0.59.0] - 2026-04-25 - Project Profile + Template metadata 게이트 도입

VAIS sub-agent의 default-execute anti-pattern 해소를 목표로 한 메타-VAIS 리팩터링 피처 `subagent-architecture-rethink` Sprint 1~3 완료. F1 Project Profile schema + F2 Template metadata schema + 산출물 카탈로그 인프라 도입. feature flag OFF로 backwards compat 보장.

### Added

- F1 Project Profile schema v1 (12 변수) - `lib/project-profile.js` 신규 (590 LOC, 8 함수: loadProfile/validateProfile/evaluateScopeConditions/buildContextBlock/isProfileGateEnabled 등)
- F2 Template metadata 검증 - `scripts/template-validator.js` 신규 (CLI + --depth-check, exit 0/1/2)
- 산출물 카탈로그 빌더 - `scripts/build-catalog.js` 신규 (gray-matter scan -> catalog.json, by_phase/by_policy/by_intent 인덱스)
- ideation-guard PostToolUse 훅 - `hooks/ideation-guard.js` 신규 (Profile 합의 prompt + extractProfileDraft 키워드 스캔 30+개)
- 통합 테스트 - `tests/integration/profile-gate.test.js` (T-01~T-07) + `template-validator.test.js` (TV-01~TV-08)
- 신규 의존성 - js-yaml ^4.1.0, gray-matter ^4.0.3
- 보안 G-1: path traversal 차단 + secret 패턴 차단 + FAILSAFE_SCHEMA

### Documentation

- `subagent-architecture-rethink` 메타-VAIS 리팩터링 피처 - 25+ 문서 / ~7500 lines (ideation 8턴 + plan + design + do PRD + qa Gap 분석)
- 4단계 메타-프레임 (제품의 탄생 Core/Why/What/How) 채택
- 메타-원칙 합의: 산출물(검증된 프레임워크)이 sub-agent의 정의/경계/계약을 결정한다
- 50+ 산출물 카탈로그 + 정전 cross-reference 17개 (Rumelt/Cagan/Torres/SRE Book/DORA 등)
- 실행 정책 4분류 (Always/Scope/User-select/Triggered) + Project Profile 12 변수
- C-Suite 공존(clevel-coexistence) 적용 - 같은 main.md에 CPO/CTO H2 섹션 append
- Decision Record 36건 누적 (D-1~D-8 + D-D1~D-D13 + D-T1~D-T5 + D-IA-01~D-IA-08 + D-IM-01~D-IM-04 + D-Q1~D-Q4 + D-CR1~D-CR3)
- CTO QA Sprint 1~3 검증 결과 (`04-qa/cto-qa-results.md`) - 자동 검증 3대 통과 (테스트 263 pass / plugin 0 err / lint 0 warn) + SC 4/6 MUST 통과 (SC-01/02/03/07)
- CTO Report (`05-report/main.md`) - Sprint 1~3 종결 보고서 + Beta→GA 로드맵 (Sprint 4~14, 약 11주) + Lessons Learned + KPI
- CPO Report (`05-report/cpo-product-report.md`) - 부분 Beta 4단계 (Beta-1~3 → GA) + Persona 가치 평가 + PRD v2.0 진화 권장

### Changed

- `vais.config.json` - `orchestration.profileGateEnabled: false` (feature flag, 안전 배포)
- `hooks/hooks.json` - ideation-guard PostToolUse 훅 등록
- `output-styles/vais-default.md` - 변경 이력 표 정리

## [0.58.5] - 2026-04-23 — plan 템플릿 3-tier 재정의 (Minimal/Standard/Extended)

v0.58.4 의 plan-minimal 에 이은 후속 — **현행 plan.template.md (348줄) 가 실질적으로 Extended (CTO 단독 강행 all-in-one) 용이었음을 재인식**하고, 일반 피처용 진짜 Standard 템플릿을 신설. CPO PRD ↔ CTO plan 중복(사용자 스토리·기능 상세·정책 등) 제거 + design phase 영역(화면·ER·API) 제거.

### Added — `plan-standard.template.md` (~180줄)

- `templates/plan-standard.template.md` 신설 — Scope Contract + Context Anchor + Decision Record + 아이디어 요약(1표) + §0.7 PRD 강행 체크 + §2 Plan-Plus + §4 기능 요약 + §5 비즈니스 규칙 + §6 비기능 + Success Criteria + Impact Analysis + §7 기술 스택 + Topic/Scratchpad.
- **제거된 섹션** (→ Extended 또는 CPO PRD / design phase 로 이관):
  - §0.5 MVP 매트릭스 → CPO PRD 영역
  - §0.6 경쟁 분석 → CBO market-researcher 영역
  - §1 개요 → §0 아이디어 요약과 중복
  - §3 사용자 스토리 → §0 시나리오로 흡수
  - §4.2 기능 상세 (트리거/정상/예외 흐름) → Do 단계 구현 시 기록
  - §5.2 권한 매트릭스 / §5.3 유효성 검증 → Extended 또는 design
  - §7.1 UI 컴포넌트 라이브러리 선정 표 → design phase
  - §8 화면 목록 → design phase
  - 데이터 모델 ER / API 엔드포인트 상세 → design 또는 db-architect/backend-engineer
  - §9 일정 → CPO backlog-manager 영역

### Changed — 템플릿 리네임

- `templates/plan.template.md` → `templates/plan-extended.template.md` (내용 무변경, 제목/상단 주석/하단 버전 태그만 갱신). PRD 부재 CTO 단독 신규 피처 + all-in-one 용도로 위상 명시.
- `agents/cto/cto.md` CP-1 분기표 업데이트 — A. Minimal → `plan-minimal.template.md` (~60줄) / B. Standard → `plan-standard.template.md` (~180줄, 권장) / C. Extended → `plan-extended.template.md` (~350줄).
- `agents/cto/cto.md` 템플릿 철학 설명 확장 — 3-tier 각자의 역할과 제거된 섹션의 이전 경로 명시.
- `agents/cbo/cbo.md` Template References — `plan.template.md` → `plan-standard.template.md (기본) / plan-minimal / plan-extended` 3개 병기.
- `skills/vais/utils/init.md` — 코드 역생성은 all-in-one 필요하므로 `plan-extended.template.md` 로 변경.

### Why (설계 철학)

- CPO PRD 존재 시 CTO plan 에서 사용자 스토리/기능 상세/정책 재수집 = **phase 간 중복** = drift 유발. 반면 같은 규칙을 같은 phase 안에서 5번 반복하는 것(예: AskUserQuestion)은 하네스 효과 → **"하네스 중복은 유지, phase 중복은 제거"** 가 이번 기준.
- CTO 단독 강행 현실(PRD 없는 피처가 다수) 은 §0.7 강행 모드 섹션을 **Standard 에도 포함**해 대응. Extended 는 "PRD 없이 all-in-one 을 한 문서에 전부" 쓸 때만 필요.
- 3-tier 독립 파일은 harness 구조적 중복 — 각 tier 가 자기 파일을 갖기 때문에 drift 경계가 파일 단위로 봉쇄됨.

### Dog-fooding

- 본 meta-feature 이므로 별도 feature 문서 없이 CHANGELOG 기록 (Rule #9).
- 기존 피처 문서들 (plan-scope-contract 등) 은 소급 영향 없음 — 이미 작성된 main.md 는 그대로 유지.

### Testing

- `npm test` — 템플릿은 런타임 코드가 참조하지 않으므로 테스트 영향 없음.
- `node scripts/vais-validate-plugin.js` — 템플릿 디렉토리 구조 검증 통과 확인.

### Migration

- 기존 `plan.template.md` 경로 참조는 **없음** (모든 활성 참조는 본 커밋에서 업데이트). legacy docs/guide 내 historical 참조는 기록용으로 유지.
- 신규 피처는 CP-1 에서 **B. Standard 가 권장**. CTO 단독 + PRD 부재 + 다수 섹션 필요 시 C. Extended 선택.

---

## [0.58.4] - 2026-04-23 — harness prose 압축 + enforcement 승격 + plan-minimal 템플릿

v0.58.3 scope contract 의 후속. 사용자 토론 결과 반영 — "drift 를 구조적 중복으로 봉쇄" 철학(중복은 유지)을 지키면서 **규칙당 prose 압축 + warn→fail 승격 + minimal 템플릿 신설**으로 토큰 절감과 스콥 축소를 동시 달성.

### Changed — Prose 압축 (규칙 수·배치 불변)

- `agents/_shared/subdoc-guard.md` **70→39줄** (-44%): canonical 축약 → 36 sub-agent 에 re-patch, 총 **~1,116줄 제거**
- `agents/_shared/clevel-main-guard.md` **110→71줄** (-35%): 6 C-Level agent 에 re-patch, 총 **~234줄 제거**
- `agents/{ceo,cto,cpo,cso,coo,cbo}/*.md` common-rules 블록 내부 prose 축약 (AskUserQuestion 자가 점검을 체크리스트 형태로 압축). 6 agent 합 **~82줄 제거**. 규칙 수·배치는 **전부 보존** (AskUserQuestion 5곳 중복 유지).
- 총 agent md 절감: 약 **1,430줄**

### Changed — Enforcement 승격

- `vais.config.json > workflow.scopeContractPolicy.enforcement`: `warn` → `fail` — plan/main.md 에 요청 원문/In-scope/Out-of-scope 3섹션 중 하나라도 누락 시 doc-validator `exit(1)` 차단 (v0.58.3 은 warn only 였음).
- `vais.config.json > workflow.cLevelCoexistencePolicy.mainMdMaxLinesAction`: `warn` → `refuse` — main.md 가 200줄 초과 AND topic 0 AND `_tmp/` 0 조건 충족 시 (W-MAIN-SIZE) doc-validator `exit(1)` 차단.
- `scripts/doc-validator.js` — `mainMdMaxLinesAction: "refuse"` 를 `cLevelCoexistencePolicy.enforcement` 와 독립적으로 처리 (coex enforcement 가 여전히 warn 이어도 size 초과는 차단). W-MAIN-SIZE 만 필터링하여 exit(1).
- `agents/cto/cto.md` "Plan Scope Default" 섹션 — enforcement 승격 명시.

### Added — plan-minimal 템플릿

- `templates/plan-minimal.template.md` **63줄** 신설 — Scope Contract 3섹션 + Context Anchor + Decision Record + 변경 대상 + Success Criteria + 관찰 섹션. 경쟁 분석 / MVP 매트릭스 / 유저 시나리오 / 기술 스택 nice-to-have 섹션 제거. 표준 템플릿 `plan.template.md` (348줄) 대비 **82% 축소**.
- `agents/cto/cto.md` CP-1 분기 — "A. 최소" 선택 시 `plan-minimal.template.md` 로드, "B. 표준"/"C. 확장" 은 기존 `plan.template.md` 유지. **기존 경로 무변경 (역호환 100%)**.

### Why (설계 철학)

- 중복은 drift 봉쇄 수단이므로 **제거 대상이 아니라 압축 대상**. 같은 규칙을 같은 횟수만큼 반복하되 문장만 줄임.
- enforcement 승격의 효과는 **"하네스 작동 실패 → 재작업 루프"를 제거**하는 것 — net 토큰 절감은 첫 통과율 상승에서 나옴.
- plan-minimal 은 v0.58.3 Minimum Viable Plan default 의 structural backstop — 계약이 지켜져도 템플릿이 부풀어 오르는 압력을 그릇 크기로 선제 차단.

### Dog-fooding

- 본 피처 자체는 VAIS plugin 내부 개선 (meta-feature) 이므로 별도 feature 문서 없이 CHANGELOG 로 기록 (Rule #9: Lake 는 사용자가 지정).
- 기존 4개 피처 중 `plan-scope-contract` 만 3섹션 충족. 나머지 3개는 v0.58.3 이전 작성물로 건드리지 않으면 안전 (active feature 만 doc-validator 대상).

### Testing

- `npm test` — tests 는 validate 함수 직접 호출만 하므로 enforcement 승격 영향 없음 (exit code 는 main() 에서만 결정).

### Deferred

- `retry` 시맨틱 doc-validator 구현 (스키마만 있고 미구현) — gate-manager 와 연동하여 phase 재실행 트리거로 확장 예정 (v0.59+).
- 타 C-Level (CPO prd-writer, CBO market-researcher 등) 에 plan-minimal 적용 확산 — CTO 시범 후 효과 관찰.

## [0.58.3] - 2026-04-23 — plan scope contract 3섹션 의무화 + W-SCOPE validator

GA 이벤트 scope creep 사례 (사용자가 요청한 2개 이벤트 대비 agent 가 전체 스캔+수정까지 plan 에 포함) 를 계기로 **plan phase 의 scope 계약을 구조적으로 강제**. CLAUDE.md Rule #9 (Boil the Lake) 를 "Lake 는 사용자가 지정한다" 로 명문화하고, plan/main.md 상단에 `요청 원문 / In-scope / Out-of-scope` 3섹션을 의무화하여 사용자가 1초 내 scope 이탈을 감지할 수 있도록 함. 재작업 사이클이 "작은 수정에 큰 비용" 체감의 본질이라는 진단 이행.

### Added

- **plan-scope-contract 규약**: `templates/plan.template.md` 최상단에 `## 요청 원문` / `## In-scope` / `## Out-of-scope` H2 3섹션 의무화
- `scripts/doc-validator.js`: `validateScopeContract()` 함수 + `W-SCOPE-01/02/03` 경고 (severity=warn, 기존 피처 역호환 유지)
- `agents/cto/cto.md`: `## Plan Scope Default (v0.58.3+)` 섹션 추가 — "사용자 요청 원문 축약 금지 + In-scope 에 자발 확장 금지 + 품질 리스크는 관찰 섹션에 기록만"
- `lib/observability/schema.js`: `plan_completed` / `plan_rewrite_requested` 이벤트 스키마 (SC-01 측정용, 자동 발화 훅은 별도 피처로 분기)
- `vais.config.json`: `workflow.scopeContractPolicy` 정책 키 (subDocPolicy/cLevelCoexistencePolicy 와 동일 구조)
- `tests/doc-validator-scope.test.js`: W-SCOPE 규칙 단위 테스트 7 assertion

### Changed

- `CLAUDE.md` Rule #9 (Boil the Lake) 부연 1줄 추가: "Lake 는 사용자가 지정한다. AI 는 Lake 를 자의로 확장하지 않는다. 자발 감지한 확장 후보는 `## 관찰 (후속 과제)` 섹션에 기록만 하고, 사용자 명시 승인 전까지는 In-scope 에 포함하지 않는다."

### Dog-fooding

- 이 피처의 plan/main.md 자체가 새 규약을 준수 (H3→H2 self-correction 1건). validator 실행 시 scope/subdoc/coexistence 경고 0건.
- Out-of-scope 에 후속 피처 3개 (event-log 자동 발화, F4 공통 헤더, CEO triage gate) 를 명시하여 Rule #9 를 실천.

### Testing

- `npm test` — 220 pass / 0 fail / 3 skipped (이전 210 → +10 신규 W-SCOPE assertion)
- matchRate 100, Critical 0 (auto-judge 통과)

### Deferred (후속 피처 후보)

- `plan-scope-observability` — event-log 자동 발화 훅 + reason 키워드 휴리스틱 + SC-01 대시보드
- `template-include-mechanism` — F4 공통 헤더 승격을 위한 `templates/_shared/` include 시스템
- `ceo-scope-triage` — trivial/small/feature/launch 4단계 라벨링 gate (1+2+a 효과 관찰 후)


## [0.58.2] - 2026-04-20 — status 스키마 손상 경고 메시지 개선

v0.58.1 에서 추가된 방어 가드/try-catch 가 발동할 때 사용자에게 **복구 방법이 명시되지 않던** 문제 수정. 업데이트 후 hook 경고만 보고 원인/해결을 모르는 상황 방지.

### Changed

- `hooks/session-start.js` — status 스키마 손상 경고 메시지에 **복구 명령 포함**: "`.vais/status.json` 삭제 후 세션 재시작 (진행 상태 초기화됨)". stderr + ctx(피처 목록) 양쪽 동일.

## [0.58.1] - 2026-04-20 — session-start hook 크래시 핫픽스

타 프로젝트(vais-management 등)에서 구 스키마 `.vais/status.json`(v0.49.x 시절 `rolePhases` 만 있고 `phases` 필드 누락) 이 로드될 때 `lib/status.js:328` 에서 `TypeError: Cannot read properties of undefined` 로 SessionStart hook 전체가 실패하던 문제 수정.

### Fixed

- `lib/status.js` — `getProgressSummary` 와 `updatePhase` 가 `feature.phases` 누락 시 빈 객체로 방어 (TypeError 방지).
- `lib/core/migration.js` — v2→v3 마이그레이션에 `phases` 6단계 백필 추가 (구 스키마 자동 승격).
- `hooks/session-start.js` — 피처별 `getProgressSummary` 호출을 try/catch 로 감싸 한 피처의 스키마 손상이 hook 전체를 죽이지 않도록 방어. 훅 진입 시 `ensureMigrated()` 자동 호출로 구 스키마 자동 승격.
- `.claude-plugin/marketplace.json > metadata.version` — v0.58.0 릴리즈에서 0.57.0 으로 남아있던 stale 값 0.58.1 로 동기화.

## [0.58.0] - 2026-04-20 — C-Level Coexistence

v0.57 `_tmp/` 모델이 sub-agent 경합만 해결하던 공백을 보완. **같은 `{phase}/main.md` 에 여러 C-Level 이 공존**하도록 append-only 멀티-오너 규약 + `## [{C-LEVEL}]` H2 헤딩 섹션 + Multi-owner Decision Record + topic frontmatter `owner` 필수. 사용자 원문: *"여러 c-level이 참여를 해서 문서를 작성하게 되면 기존의 pdca의 main.md에 덮어쓰려는 현상"*.

**F14 (자가 발견 편입)**: v0.57 `_tmp/→topic` 루프가 sub-agent 호출을 전제해서 CTO 직접 작성 phase(UI 없는 메타 피처 등) 에서 main.md 비대화가 재발하는 현상을 진행 중 발견. `mainMdMaxLines` 정책 + `W-MAIN-SIZE` 경고로 해결. 본 피처 문서 자체가 리팩토링되어 규칙을 시연.

### Added

- `vais.config.json > workflow.topicPresets` **v2 스키마** — phase×c-level 계층(`_schemaVersion: 2`). v1 배열 형식 backward-compat 유지.
- `vais.config.json > workflow.cLevelCoexistencePolicy` — `enforcement` / `mainMergeRule`(`append-only` 기본) / `sectionMarkerStyle`(`heading` 기본) / `ownerRequired` / `reentrySectionReplace` / `reentryChangelogRequired` / **`mainMdMaxLines: 200` (F14)** / **`mainMdMaxLinesAction` (F14)**.
- `agents/_shared/clevel-main-guard.md` — canonical guard (11 섹션, v0.58.0 마커). Progressive disclosure 패턴 그대로.
- `scripts/patch-clevel-guard.js` — idempotent 6 C-Level agent md 패치. v0.57 `patch-subdoc-block.js` 선례 재사용.
- `lib/status.js` — 신규 함수 7개: `getTopicPreset`, `registerTopic`, `listFeatureTopics`, `getFeatureTopics`(D-Q6 인터페이스), `listScratchpadAuthors`(D-Q3 헬퍼), `getOwnerSectionPresence`, **`getMainDocSize`(F14)**. status.json `features.{name}.docs.topics[]` 신규 인벤토리.
- `scripts/doc-validator.js` — `validateCoexistence()` + `coexistenceWarnings[]` JSON 필드 + `formatCoexistenceWarnings()`. 경고 코드 5종: **W-OWN-01** (topic frontmatter owner 누락), **W-OWN-02** (owner ∉ C-Level enum), **W-MRG-02** (Decision Record Owner 컬럼 누락), **W-MRG-03** (topic ≥ 2 / owner 섹션 0개), **W-MAIN-SIZE** (F14, main.md > `mainMdMaxLines` AND topic 0 AND `_tmp/` 0).
- 6 C-Level agent md (`agents/{ceo,cpo,cto,cso,cbo,coo}/*.md`) 본문에 clevel-main-guard 블록 주입 (advisor → subdoc → clevel-main 순서).
- `CLAUDE.md` **Rule #15** 신설 — C-Level 공존 원칙. `AGENTS.md` / `README.md` 동기화.
- `templates/{plan,design,do,qa,report}.template.md` — Executive Summary `Contributing C-Levels` 컬럼(plan), Decision Record(multi-owner) Owner 컬럼, `## [{C-LEVEL}]` 플레이스홀더 주석, **size budget 주석 (F14)**, `template version: v0.58.0`.
- `tests/clevel-coexistence.test.js` — T1~T10 케이스(topicPresets v1/v2 lookup, registerTopic/listFeatureTopics 왕복, W-OWN-01/02, W-MRG-02/03, **W-MAIN-SIZE (T9/T10)**, 재진입 규칙).
- **(QA CP-Q B 선택, TD-5)** `lib/patch-block.js` — body-block 주입 공통 헬퍼 (`applyBlockPatch` / `loadBlock` / `patchFile` / `parseCliFlags`). `patch-subdoc-block.js` + `patch-clevel-guard.js` 2종이 thin wrapper 로 전환 (각 ~50 라인).

### Changed

- `vais.config.json > version`: 0.57.0 → 0.58.0.
- `package.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` — 0.58.0.
- **(QA CP-Q B 선택, TD-4)** `scripts/doc-validator.js` W-TPC-01 정규식 완화 — `^##\s+큐레이션 기록` → `^##\s+(?:[\d.]+\s+)?큐레이션\s*기록` (번호 접두 허용). 본 피처 자체 문서 오탐 6건 → 0건.
- **(QA CP-Q B 선택, TD-5)** `scripts/patch-subdoc-block.js` + `scripts/patch-clevel-guard.js` 공통 로직을 `lib/patch-block.js` 로 추출. 기능 동일, idempotent 유지 (2회차 6/6 + 36/36 skip-same-version 확인). `patch-advisor-frontmatter.js` 는 frontmatter 변경이라 범위 밖 유지.

### Compat

- v0.57 `_tmp/` / `subDocs[]` / `subdoc-guard.md` / `subdoc.template.md` / `W-SCP-*` / `W-TPC-01` / `W-IDX-01` / `W-MAIN-01` **전부 무변경**. 기존 v0.56/v0.57 피처 재마이그레이션 없음 (호환성 원칙).
- `topicPresets` v1 배열 형식 (`"01-plan": ["a","b"]`) 도 계속 지원 (`getTopicPreset()` duck-typing).
- `doc-validator.js` exit code 영향 없음 (enforcement=warn 기본).

### Deferred

- `W-MRG-01` (git 이력 기반 이전 섹션 삭제 감지) — v0.58.1.
- F10 CEO 라우팅 컨텍스트 자동 전파 구현(`getFeatureTopics` 인터페이스만 준비) — v0.58.1.
- `enforcement=fail` 강제화 — v0.59+.

### Self-dog-food

- 본 피처 `docs/clevel-doc-coexistence/01-plan/main.md` (81 lines) + `02-design/main.md` (94 lines) — F14 size budget 자가 통과. 3 plan topic + 3 design topic + interface-contract.md 로 분리.

## [0.57.0] - 2026-04-19 — Sub-doc Preservation

C-Level `main.md` 에 축약되어 사라지던 sub-agent 원본 분석을 `_tmp/{agent-slug}.md` scratchpad 로 **영구 보존**하고, C-Level 이 이를 **큐레이션**하여 topic 별 `{topic}.md` 문서로 합성하는 2-layer 문서 모델 도입. 사용자 원문: *"sub agent의 문서를 모두 남기기에는 커지고 비효율적. sub agent 문서를 읽고 c-level이 topic에 맞게 정리"*.

### Added

- **컨벤션 (Batch A)**:
  - `vais.config.json > workflow.docPaths` 확장: `topic`, `scratchpad`, `scratchpadQualified`, `systemArtifacts`
  - `vais.config.json > workflow.topicPresets`: 6 phase × 기본 topic 프리셋 (C-Level 확장 가능)
  - `vais.config.json > workflow.subDocPolicy`: `enforcement` (warn|retry|fail, 기본 warn) + `scratchpadPreserve` + `scratchpadMinBytes` + `requireCurationRecord` + `reportPhase`
  - `agents/_shared/subdoc-guard.md` 신규 (canonical source — 작성 규칙, qualifier, 금지 사항, Handoff 스펙)
  - `templates/subdoc.template.md` 공통 sub-doc 템플릿 (Context / Body / Decisions / Artifacts / Handoff 6섹션)

- **35 sub-agent 일괄 패치 (Batch B)**:
  - `scripts/patch-subdoc-block.js` — idempotent 패치 스크립트 (마커 기반, dry-run / verbose / 버전 교체 지원)
  - 36 sub-agent `.md` 본문에 subdoc-guard 블록 직접 삽입 (C-Level 6 + CEO 2 meta 제외)
  - **중요 발견**: `includes:` frontmatter 는 Claude Code sub-agent 런타임에 미통합 (smoke test 로 검증). Option A (블록 직접 복붙) 로 pivot — `_shared/subdoc-guard.md` 는 source of truth 역할 전환.

- **라이브러리/스크립트/테스트 (Batch C)**:
  - `lib/status.js`: `registerSubDoc / listSubDocs / unregisterSubDoc` 3 함수 + `status.json features.{f}.docs.subDocs[]` 스키마
  - `scripts/doc-validator.js`: `validateSubDocs()` + 6 경고 코드 (`W-SCP-01~03` / `W-TPC-01` / `W-IDX-01` / `W-MAIN-01`)
  - `scripts/auto-judge.js`: `judgeCTO` 에서 `main.md` → `_tmp/qa-engineer.md` fallback 파싱 (Critical 메트릭)
  - 테스트 31 건 신규: `status-subdoc` (13) + `doc-validator-subdoc` (12) + `auto-judge-fallback` (6)
  - 픽스처 3 건: `tests/fixtures/subdoc-{index,engineer,auditor}.sample.md`

- **Release (Batch D)**:
  - 6 C-Level agent md 에 "Sub-doc 인덱스 포맷" 섹션 추가 (`scripts/patch-clevel-subdoc-section.js`)
  - 6 phase 템플릿에 "Topic Documents" + "Scratchpads" 섹션 (template version v0.57.0)
  - `CLAUDE.md` Rule #3 확장 + **Rule #14 신설** (Sub-doc 보존 원칙)
  - `AGENTS.md` 필수 규칙 #7 추가 (동기화)
  - `README.md` Document Structure — 2-layer 모델 + `_tmp/` 도식

### Changed

- `docs/{feature}/{NN-phase}/main.md` 역할 재정의: 의사결정 인덱스 + Topic Documents + Scratchpads (축약 손실 해결)
- Sub-agent 산출물 저장 규칙: ad-hoc (`infra.md`, `review.md`, `strategy.md`, `performance.md`) → `_tmp/{agent-slug}.md` + qualifier
- `lib/registry/agent-registry.js` 의 `loadAgent()` / `mergedBody` 는 **advisor 프롬프트 빌더 전용** 임을 Do 문서 v1.1 에 명시 (runtime agent invocation 에는 미사용)

### Rationale

- v0.56 기준 35+ sub-agent 중 ~5개만 자기 문서 남김. qa-engineer 의 60+ Critical/Important 이슈가 CTO main.md 요약 5줄로 압축되어 **원본 추적 불가**
- 병렬 Do 단계에서 3 agent 가 같은 main.md 에 Write → race condition
- 해결: sub-agent = `_tmp/*.md` 전담, C-Level = 큐레이션 + topic 합성 전담 — race 제거 + 원본 보존 + topic 중심 독서

### Migration

- **기존 v0.56 이전 피처 문서는 무변경** (main.md 단독 허용 유지, `_tmp/` 부재는 경고 대상 아님)
- 신규 피처부터 2-layer 모델 적용 권장
- 기존 ad-hoc sub-doc 5건 은 신규 피처부터 `_tmp/{slug}.md` 또는 `{slug}.{qualifier}.md` 로 이전. `interface-contract.md` 는 시스템 산출물 예외

### Test stats

- 162 pass → **193 pass** (+31) / 0 fail / 3 skipped / 0 회귀
- plugin-validator: 0 오류 / 0 경고

### Known Limitations

- `includes:` frontmatter 는 Claude Code sub-agent runtime 에 **미통합** 확인됨 (이 릴리즈 의 block-direct-inject 가 유일하게 동작하는 방식)
- `loadAgent()` 의 advisor 프롬프트 이외 용도는 별도 감사 필요 (TD-2, TD-3 — 후속 스프린트)
- `guide/v057/*` 재작성은 Batch E 로 이관 (7 파일 대량 편집 — 본 릴리즈 범위 외)
- 특화 템플릿 5종 (engineer/analyst/auditor/designer/researcher) 은 **v0.57.1** 로 이연

## [0.56.2] - 2026-04-18 — Argument Hint 포맷 정렬

### Fixed

- `skills/vais/SKILL.md` argument-hint 를 구 3-토큰 `[action] [feature]` 에서 4-토큰 `[c-level] [phase] [feature]` 로 수정 (output-style 엄격 규칙 일치)
- SKILL.md 인트로 예시 `/vais cto {feature}` → `/vais cto plan {feature}` 로 일관성 확보

## [0.56.1] - 2026-04-17 — Gate Awareness

v0.56.0 에서 gate 파이프라인은 동작하지만 각 agent 가 "어떤 메트릭으로 평가받는지" 모르는 문제를 해소. sub-plan 07 T-11 (Chunk D 중 유일하게 실용 가치 높은 항목) 만 선별 반영.

### Added

- **6 개 C-Level agent markdown 에 "Gate 통과 조건 (v0.56+)" 섹션 추가**:
  - `agents/cpo/cpo.md`: `designCompleteness` — PRD 8 섹션 판정 패턴 (한/영 헤딩 모두), 80자 최소 규칙
  - `agents/cto/cto.md`: `matchRate` + `criticalIssueCount` — Gap analysis saveGapAnalysis 필수, QA doc `Critical: N` 패턴
  - `agents/cso/cso.md`: `criticalIssueCount` + `owaspScore` + **roleOverride** (matchRate 95 / codeQualityScore 80) 명시
  - `agents/cbo/cbo.md`: `marketingScore` = SEO × 0.5 + GTM × 0.5, SEO 점수 + 비용/수익/ROI 3 키워드 파싱 규칙
  - `agents/coo/coo.md`: `opsReadiness` — lint/test/build/deploy 4 키워드 (영문) 언급 필요
  - `agents/ceo/ceo.md`: CEO 는 동적 라우팅 주체 — 자체 gate 없음. C-Level verdict 집계만 명시

### Rationale

- v0.56.0 MVP 에서 `VAIS_GATE_MODE` 기본값 `warn` 이라 agent 가 파싱 규칙 몰라도 차단 없음. 하지만 `strict` 로 쓰려면 agent 가 산출물 작성 시 메트릭 패턴을 알아야 auto-judge 의 false negative 방지.
- Chunk D 의 나머지(T-3 guidance 모듈 분리, T-8 gate-check 갱신) 는 **YAGNI** — 현재 인라인/기존 구조로 충분.

### Test stats

162 pass / 0 fail / 3 skipped (v0.56.0 대비 변화 없음 — agent md 변경은 런타임 영향 없음).

## [0.56.0] - 2026-04-17 — Activation

v0.55 Simplification 으로 정리한 토대 위에 파일만 있고 런타임에 연결되지 않았던 3대 기능(advisor/gate/tools)을 실제 호출 경로로 묶어 동작시킨 릴리즈. sub-plan 06/07/08 전부 포함.

### Added — Advisor 런타임 활성화 (sub-plan 06)

- `scripts/advisor-call.js` (140 LOC): agent markdown 에서 Bash 로 호출하는 fallback CLI 진입점. 4 모드 지원 (disabled/native/wrapper/missing args), stdout=advice / stderr=status.
- `lib/advisor/wrapper.js`: `cost-monitor.checkBudget/recordCall` + `observability.EventLogger` 연결. 각 status (ok/budget_block/unavailable/timeout) 별 이벤트 발행.
- `hooks/session-start.js`: 시작 시 `scripts/check-cc-advisor-support.js` 를 spawnSync 로 실행 → `.vais/advisor-mode.json` 작성 (graceful, 3s timeout).
- `agents/_shared/advisor-guard.md`: Fallback 모드 CLI 호출 가이드 섹션 추가.
- `package.json` → `optionalDependencies`: `@anthropic-ai/sdk ^0.30.0` (미설치 환경에서도 npm install 성공).
- `tests/advisor-integration.test.js` + `tests/advisor-call-cli.test.js`: wrapper 경로 2 + CLI 4 모드 + 단위 1 = 총 7개 테스트 추가.

### Added — Gate 활성화 (sub-plan 07)

- `vais.config.json > gates`: `defaults` (8 메트릭 threshold) + `roleOverrides` (cso: matchRate=95, codeQualityScore=80). 기존 `gates.cto.plan` 유지.
- `scripts/auto-judge.js`: 5 개 judge 함수가 gate-manager 표준 메트릭 반환 (judgeCPO→designCompleteness, judgeCTO→matchRate+criticalIssueCount, judgeCSO→criticalIssueCount+owaspScore, judgeCBO→marketingScore, judgeCOO→opsReadiness).
- `lib/quality/gate-manager.js`: `loadGateConfig()` + `getEffectiveThresholds()` 가 config defaults/roleOverrides 를 GATE_DEFINITIONS 위에 병합.
- `scripts/agent-stop.js`: 4-step pipeline — (1) doc-validator → (2) cp-guard → (3) auto-judge × gate-manager.checkGate → (4) guidance (verdict icon + score + recommendation).
- `VAIS_GATE_MODE` env var (off/warn/strict) 지원: strict + fail 시 exit 1.
- observability: gate event 에 `role/phase/verdict/score/metrics/completion` payload.
- `tests/gate-manager.test.js` 확장 3 + `tests/gate-activation.test.js` 신규 5 = 총 8개 테스트 추가.

### Added — Tools Cleanup (sub-plan 08)

- `/vais dashboard` 커맨드 신설: `skills/vais/utils/dashboard.md` + `skills/vais/SKILL.md` 유틸리티 목록 등록. 출력 경로 `docs/dashboard.html` → `.vais/dashboard.html` 로 변경.
- `agents/cbo/seo-analyst.md`: SEO 감사 CLI (`scripts/seo-audit.js`) 호출 가이드 섹션 추가 (A~O 카테고리, 점수 해석, 워크플로우).

### Removed (sub-plan 08)

- `scripts/refactor-audit.js` (458 LOC): v0.48→v0.49 리팩터 일회성 도구. 런타임 참조 0.

### Changed

- `agents/_shared/advisor-guard.md`: 기존 "native 전제" 가이드에 wrapper 모드 fallback 안내 추가.

### Migration notes

- `VAIS_GATE_MODE`: 기본 `warn` (gate 판정을 stderr 로 출력만, 사용자 흐름 차단 없음). 프로덕션 차단을 원하면 `strict`. 완전 비활성 원하면 `off`.
- `ANTHROPIC_API_KEY` 환경변수 + `@anthropic-ai/sdk` 설치 상태에 따라 `scripts/check-cc-advisor-support.js` 가 자동으로 `wrapper` 또는 `disabled` 모드 판정.
- Chunk D (guidance 모듈 분리, gate-check.js 갱신, agent markdown 의 "gate 통과 조건" 섹션) 는 v0.57+ 로 이연.

### Test stats

162 pass / 0 fail / 3 skipped (v0.55.0 의 148 pass 대비 +14).

## [0.55.0] - 2026-04-17 — Simplification

v0.50 full overhaul 이후 "파일은 만들어졌으나 런타임에 연결되지 않은 모듈"을 전수조사하여 제거. 기능 축소가 아닌 **설계와 실제 사용의 정합성 회복**. 남긴 파일(`lib/advisor/`, `lib/registry/`, `lib/quality/gate-manager.js`, `lib/control/cost-monitor.js`)은 v0.56 "Activation" 릴리즈에서 런타임에 연결 예정.

### Removed

- **CI**: `.github/workflows/ci.yml` 삭제. 플러그인 자체 CI는 Claude Code 마켓플레이스 유통에 필수 아님. 로컬 `npm test`, `npm run lint`, `.hooks/pre-commit`으로 검증. 코드 품질 도구(ESLint/pre-commit/legacy-path-guard)는 전부 유지 (CP-1).
- **Dead code `lib/control/`** (~1,128 LOC): trust-engine, loop-breaker, blast-radius, checkpoint-manager, automation-controller, index — 런타임 호출 0회. (`cost-monitor`는 v0.56 advisor 활성화에 사용되므로 유지)
- **Dead code `lib/pdca/`** (~805 LOC): feature-manager, session-guide, decision-record, automation, index — `lib/status.js`가 이미 동등 기능 제공.
- **중복 모듈**: `lib/validation/*` (scripts/와 중복), `lib/quality/template-validator.js` (소비자 0), `lib/core/migration-engine.js` (런타임은 `lib/core/migration.js` 사용).
- **State-machine 이중화 정리** (CP-4 D): 구 `lib/core/state-machine.js`(601 LOC) 삭제 + `lib/status.js`의 dead 함수 `transitionPhase`/`getAvailableTransitions`(~90 LOC) + `_stateMachine` 헬퍼 삭제 + `state-machine-v050.js` → `state-machine.js` rename.
- **테스트**: `tests/migration-engine.test.js`, `tests/scenario-verification.test.js` 삭제. `tests/state-machine-v050.test.js` → `tests/state-machine.test.js` rename.
- **`vais.config.json` 키 6개**: `automation`, `guardrails`, `parallelGroups`, `chaining`, `featureNameValidation`, `featureNameSuggestions` — 소비자 부재 또는 dead branch만 존재.
- **README.md**: GitHub Actions CI 배지 제거.

### Changed

- `lib/core/state-machine.js`: v050 6-phase(ideation optional) 스펙으로 교체. require 경로는 동일.
- 버전 4 파일 동기화: `package.json`, `vais.config.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` → `0.55.0`.

### Kept (v0.56 활성화 예정)

- `lib/advisor/` + `lib/control/cost-monitor.js` + `vais.config.json > advisor` — v0.56 sub-plan 06 (CP-3 B)
- `lib/registry/agent-registry.js` — v0.56 sub-plan 06 착수 시 필요성 재판단 (CP-5 B)
- `lib/quality/gate-manager.js` + `tests/gate-manager.test.js` — v0.56 sub-plan 07 (CP-6 C-full)
- `scripts/refactor-audit.js`, `scripts/generate-dashboard.js`, `scripts/seo-audit.js` — v0.56 sub-plan 08
- ESLint, `.hooks/pre-commit`, `scripts/check-legacy-paths.sh` — CI와 별개 (CP-1/2)
- `scripts/skill_eval/*.py` — `cso/skill-validator.md` 명시 호출

### Migration notes

v0.54.x 사용자의 `.vais/` 상태 파일과 완전 호환. `vais.config.json`에서 삭제된 키는 자동 무시됨.

### Next

v0.56.0 "Activation" 릴리즈에서 advisor 런타임, gate 메트릭 파이프라인, `/vais dashboard` 커맨드, SEO 감사 CLI를 차례로 활성화. 세부: `guide/v054/README.md §2.2`.

## [0.54.1] - 2026-04-17

### Changed

- `agents/_shared/ideation-guard.md`: ideation 허용 동작에 **Scope 판단 (첫 turn 필수)** 명시. 30분 내 직접 편집 가능한 요청은 AI가 먼저 "이건 `/vais` 규모 아닙니다. 바로 실행?" 제안
- 종료 트리거를 두 분기로 확장:
  - **A. 요약 + plan** (기존: "plan 가자" / "정리해줘" / "요약") → `docs/{topic}/00-ideation/main.md` 저장
  - **B. 직접 실행** (신규: "그냥 해줘" / "바로 실행" / "skip vais" / "끝") → 문서 없이 종료, PDCA rail 이탈
- `skills/vais/phases/ideation.md`: 진입 처리에 scope probe 단계 추가, 종료 루틴을 A/B로 분리, 경로를 NN- 규약(`00-ideation`)으로 동기화
- `README.md` Ideation 섹션: scope probe + 두 종료 분기 반영

### Removed

- `docs/_legacy/` 전체 (과거 top-level NN- 스냅샷, 보존 가치 소진)
- `docs/ci-bootstrap/`, `docs/legacy-path-guard/`, `docs/docs-structure-redesign/` 문서 — 피처 산출물 자체는 git 이력으로 보존. 과한 PDCA 문서가 검색/참조 노이즈로 작용
- `scripts/check-legacy-paths.sh` EXCEPTIONS에서 위 3개 피처 glob 제거 (더 이상 존재 않음)

### Fixed

- ideation 저장 경로가 오늘 앞선 NN- 마이그레이션(v0.54.0)에서 누락되어 있던 버그 수정

### Note

- 본 릴리즈는 이번 세션의 자기 회고에서 도출. ci-bootstrap + docs-phase-numbering 과정에서 드러난 "AI가 사소한 변경에도 PDCA 풀 사이클을 도는" 패턴 차단 목적

## [0.54.0] - 2026-04-17

### Changed

- docs phase 폴더에 NN- 숫자 접두사 도입: `plan/` → `01-plan/`, `design/` → `02-design/`, `do/` → `03-do/`, `qa/` → `04-qa/`, `report/` → `05-report/` (+`00-ideation/`). 파일 탐색기 알파벳 정렬 == 실행 순서 일치
- 3 피처 × 5 phase = 15 폴더 `git mv` rename
- agents/templates/docs/tests 48개 파일 경로 참조 일괄 업데이트 (255 → 0)
- CLAUDE.md Rule #3 매핑 테이블 추가, Rule #13 각주로 sub-folder 예외 명시
- `vais.config.json`에 `workflow.docPaths` 매핑 테이블 single-source-of-truth 추가
- `tests/paths.test.js` assertion 4개를 새 경로 반영해 업데이트

### Note

- 커맨드 UX는 불변: `/vais cto plan login` 등 phase 이름(`plan`)을 그대로 사용. 내부에서 `01-plan` 폴더로 매핑
- `docs/_legacy/`는 변경 없음 (과거 top-level `docs/NN-` 스냅샷 그대로 보존)
- `scripts/check-legacy-paths.sh` regex(`docs/[0-9][0-9]-`)는 top-level만 검사하므로 수정 불필요 — feature 하위 NN- 접두사는 차단 대상 아님

## [0.53.0] - 2026-04-17

### Added

- `ci-bootstrap`: GitHub Actions CI 워크플로우 신규 도입 (`.github/workflows/ci.yml`) — PR + main push 시 legacy-path-guard + ESLint + Tests 3종 자동 실행
- `scripts/check-legacy-paths.sh`: hook과 CI가 공유하는 legacy-path 검사 스크립트 (`--mode=staged|tree`). 예외 리스트 단일 소스 관리
- `package-lock.json`: ESLint 9.x 의존성 트리 고정 (85 packages) — `npm ci` 기반 결정적 빌드
- README: CI status 뱃지 + branch protection 수동 설정 가이드 섹션
- `docs/ci-bootstrap/` 산출물 3종 (plan/design/do)

### Changed

- `.hooks/pre-commit`: inline legacy-path 블록(28줄)을 공용 스크립트 호출 1줄로 리팩터 — hook/CI drift 방지
- `package.json`: `devDependencies.eslint: ^9.0.0` 명시 (기존 `npx` 온-디맨드 → 고정 버전)

## [0.52.2] - 2026-04-17

### Added

- `legacy-path-guard`: pre-commit hook이 `docs/NN-` 레거시 경로 패턴 커밋을 자동 차단 (기존 `.hooks/pre-commit` 확장)
- CLAUDE.md Rule #13: "레거시 경로 금지" — LLM·사람 공통 가이드라인 명시
- README "Developer Setup" 섹션: `npm run prepare-hooks` 활성화 방법 + 비활성화 + `--no-verify` 금지 안내
- `docs/legacy-path-guard/` dogfooding 산출물 6종 (plan/design/do/qa/report + qa/cso-review sub-doc)

### Changed

- `.hooks/pre-commit`: legacy-path-guard 섹션을 ESLint/tests 앞에 추가하여 fail-fast 제공

### Fixed

- CSO 리뷰에서 발견된 self-blocking deadlock 해결: hook 예외 목록에 `CLAUDE.md` 추가하여 Rule #13 설명 문구가 차기 커밋에서 자기 자신을 차단하지 않도록 함

## [0.52.1] - 2026-04-17

### Fixed

- docs 구조 리디자인(v0.52.0) 잔여 정합성 완결: 30개 파일 레거시 경로 참조 전수 제거
- `tests/paths.test.js` baseline 2 fail 해소 (옛 구조 테스트를 피처 중심으로 리라이트)
- `lib/quality/template-validator.js` phase 추출 로직을 sep 경계 기반으로 수정 (새 구조 `docs/{feature}/{phase}/main.md` 지원)
- `tests/scenario-verification.test.js` S-0 테스트를 피처 중심 구조에 맞게 재정의

### Removed

- `lib/paths.js` `ideationPath()` 함수 및 export 제거 (외부 호출자 0개 확인, 피처 중심 구조로 대체)

### Changed

- 10개 lib/agents/skills/scripts 파일의 `@see` 주석을 `docs/_legacy/` prefix로 갱신 (참조 유효성 유지)
- 6개 에이전트 문서의 sub-doc 규칙 구체화 (infra/interface-contract/review 등)
- README.md Document Structure 블록, CLAUDE.md:29 구조 주석 피처 중심으로 rewrite

### Added

- `tests/paths.test.js` 레거시 경로 사용 금지 회귀 가드 테스트
- `docs/docs-structure-redesign/` dogfooding 산출물 5종 (plan/design/design-sub/do/qa/report)

## [0.52.0] - 2026-04-16

### Changed

- docs 구조를 피처 중심으로 리디자인: `docs/{feature}/{phase}/main.md`
- 기존 phase 중심 docs를 `docs/_legacy/`로 이동
- vais.config.json docPaths 템플릿을 피처 중심 구조로 변경
- lib/paths.js resolveDocPath()에 중첩 디렉토리 자동 생성 추가
- 6개 C-Level 에이전트 산출물 경로를 피처 중심으로 갱신 (139개 경로 치환)
- templates 5개, CLAUDE.md, AGENTS.md 경로 참조 갱신

### Added

- 문서 분할 허용: phase당 main.md + sub-doc 구조 지원

## [0.51.2] - 2026-04-16

### Added

- CEO 추천 블록 위 구분선(`---`) 필수 규칙 추가
- output-styles에 "완료 아웃로" 섹션 신설
- 6개 C-Level 에이전트에 `common-outro` 블록 삽입

## [0.51.1] - 2026-04-16

### Maintenance

- skills/vais/phases/ 내 레거시 리다이렉트 stub 6개 삭제 (backend-engineer, frontend-engineer, infra-architect, qa-engineer, ui-designer, plan)

## [0.51.0] - 2026-04-16

### Added

- `/vais commit` 한국어 한 줄 커밋 메시지 지원 (Conventional Commits prefix 유지)
- 커밋 메시지 특수기호 sanitize 자동 적용 (CI/CD 호환성)
- 버전 반영 시 프로젝트 전체 grep 탐색 (하드코딩 5개 파일 → 전체 탐색)
- CHANGELOG.md 자동 생성 및 type별 섹션 분류

### Changed

- 커밋 메시지에서 multi-line body 제거 (상세 내용은 CHANGELOG에만 기록)

## [0.50.1] - 2026-04-16

### Fixed

- **Hook node resolution**: hooks가 `/bin/sh` 환경에서 `node`를 찾지 못하는 문제 수정. `run-node.sh` portable resolver 추가하여 homebrew, nvm, volta, fnm, nodenv, asdf, system 경로를 순차 탐색.

## [0.50.0] - 2026-04-16

### Major Changes

- **Role Consolidation**: CMO + CFO → **CBO (Chief Business Officer)**. 6 C-Level 구조로 단순화.
- **CBO Sub-agents (10 new/merged)**: market-researcher, customer-segmentation-analyst, seo-analyst, copy-writer, growth-analyst, pricing-analyst, financial-modeler, unit-economics-analyst, finops-analyst, marketing-analytics-analyst.
- **Ideation Phase (Optional Phase 0)**: 아이디어 숙성용 자유 대화 모드. `docs/00-ideation/` 자동 저장 + plan 단계 자동 참조. Rule #2 mandatory 목록에 포함하지 않음.
- **Advisor Tool (M-24)**: 모든 Sonnet sub-agent에 Anthropic Advisor Tool (`advisor_20260301`) 기본 활성화. Opus 4.6 advisor가 mid-generation 전술 판단 보조. `max_uses=3`, ephemeral caching 5m.
- **4-Step Harness Gate**: SubagentStop hook이 Document → Checkpoint → Gate Judgment → Transition 파이프라인 실행.
- **10+1 Scenarios**: S-1 신규 서비스 풀 개발 ~ S-10 정기 운영 + S-0 Ideation.

### Added

- `agents/cbo/` (본체 + 10 sub-agent)
- `agents/ceo/skill-creator.md`, `agents/cpo/backlog-manager.md`
- `agents/cso/secret-scanner.md`, `agents/cso/dependency-analyzer.md`
- `agents/_shared/advisor-guard.md`, `agents/_shared/ideation-guard.md`
- `skills/vais/phases/ideation.md`, `skills/vais/phases/cbo.md`
- `templates/ideation.template.md`, `docs/00-ideation/` 경로
- `lib/advisor/{wrapper,prompt-builder}.js`, `lib/control/cost-monitor.js`
- `lib/core/{state-machine-v050,migration-engine}.js`
- `lib/registry/agent-registry.js`, `lib/validation/{doc-validator,cp-guard}.js`
- `scripts/check-cc-advisor-support.js`, `scripts/patch-advisor-frontmatter.js`

### Changed

- `agents/coo/release-engineer.md` (CTO → COO), `agents/coo/performance-engineer.md` (CTO → COO)
- `vais.config.json` 전면 갱신 (cSuite.roles 6개, advisor 섹션, workflow.phases ideation 포함)
- `lib/quality/gate-manager.js` `judgePhaseCompletion` 추가
- `lib/observability/schema.js` 이벤트 9종 추가
- `hooks/events.json` v3.0.0 (9개 신규 이벤트 타입)
- 모든 Sonnet sub-agent frontmatter에 `advisor:` + `includes:` 필드 추가

### Removed

- `agents/cmo/`, `agents/cfo/` (전 디렉토리)
- `agents/ceo/retrospective-writer.md`, `agents/coo/technical-writer.md`
- `agents/cto/release-engineer.md`, `agents/cto/performance-engineer.md`
- `skills/vais/phases/cmo.md`, `skills/vais/phases/cfo.md`

### Migration

- 기존 `.vais/status.json`의 `cmo_*`, `cfo_*` 항목은 첫 실행 시 `migration-engine.js`가 자동으로 `cbo_*`로 변환 (backup: `.vais/_backup/v049-{timestamp}.tar.gz`).
- 사용자 설정의 cmo/cfo 참조는 수동 업데이트 필요.

## [0.49.2] - 2026-04-09

### Changed

- **[output-style]** `output-styles/vais-default.md` — `💡 다음` 라인에 `/vais {c-level} {phase} {feature}` 4-토큰 포맷 강제 규칙 추가. C-Level 누락(`/vais plan login`) 및 phase 누락 금지 예시 명시. 라우팅 대기 상태의 기본값을 `/vais ceo plan {feature}`로 안내. 스크린샷 제보 기반 개선.

## [0.49.1] - 2026-04-08

### Fixed

- **[CSO 2차 검토 post-push]** — code-reviewer + security-auditor 병렬 2차 위임 결과:
  - `scripts/refactor-audit.js:23` — `execSync` dead import 제거. `execFileSync` 교체 후 미사용 상태로 남아있던 import 정리.
  - `docs/04-qa/cto_refactor-clevel-agents.qa.md` SC-03 — "keywords 8/8 ≥ baseline" → "7/7 ≥ baseline" 수치 정정. v0.49.0에서 `절대금지` dead keyword 제거로 whitelist가 8 → 7개가 되었으나 QA 문서가 이전 수치로 남아있던 문서 불일치 해소.
- **[검증]** 2차 검토에서 v0.49.0의 6건 수정(절대금지 제거/arg 검증/execFileSync/try-catch/CP regex/HEAD 참조) 모두 정확히 반영되었음을 독립 확인. Critical 0건, Gate C 품질 83→88/100, Gate A OWASP 10/10.

## [0.49.0] - 2026-04-08

### Changed

- **7개 C-Level 에이전트 본문 인라인 압축 (−38%, −1,311 lines)** — 공통 보일러플레이트 중복 제거, CP 템플릿 펜스 축약, 도메인 프레임워크 표 형식화. 문장 rewording 금지 원칙으로 의미 손실 0건.
  - `agents/ceo/ceo.md`: 696 → 412 (−284)
  - `agents/cto/cto.md`: 702 → 411 (−291)
  - `agents/cso/cso.md`: 485 → 323 (−162)
  - `agents/cmo/cmo.md`: 441 → 262 (−179)
  - `agents/cfo/cfo.md`: 399 → 247 (−152)
  - `agents/cpo/cpo.md`: 366 → 239 (−127)
  - `agents/coo/coo.md`: 361 → 245 (−116)
  - **합계**: 3,450 → 2,139 (−38%)
- **skill_eval BODY_WARN (>500 lines) 해소** — CEO/CTO가 WARN 상태였으나 전부 PASS로 전환. 7/7 파일 모두 body 500줄 이하.
- **HTML 주석 마커 도입** — `<!-- @refactor:begin/end {id} -->` 7종 (common-rules, checkpoint-rules, contract, context-load, doc-checklist, handoff, work-rules)으로 공통 블록 식별. 향후 자동 추출 앵커 역할.

### Added

- **`scripts/refactor-audit.js`** — C-Level 에이전트 리팩터링 keyword/CP ID/section/phrase/frontmatter 보존 자동 검증 도구. 7개 파일 baseline snapshot(`docs/03-do/ceo_refactor-clevel-agents.baseline.json`) 기반 비교. 명령: `--init`, `--all`, `--file`, `--baseline`, `--targets`.
- **CSO Gate C 독립 코드 리뷰 실행** — code-reviewer + security-auditor 서브에이전트 병렬 위임으로 CTO 자체 감사와 별도의 독립 검증 수행. Critical 0건, 발견된 Major 3건 및 Important 1건 중 4건 즉시 수정, 3건 deferred(설계 의도).

### Fixed

- **[Security] `scripts/refactor-audit.js` execSync → execFileSync** — OWASP A03 Command Injection 잠재 패턴 제거. `execSync(\`git show HEAD:${rel}\`)` 템플릿 리터럴 → `execFileSync('git', ['show', \`HEAD:${rel}\`])` shell-safe 형식으로 변경. 현재 경로상 exploit 불가였으나 구조적 취약 지점 제거.
- **[Audit Tool] dead keyword 제거** — WHITELIST의 `절대금지` (띄어쓰기 없음) 항목이 baseline 0으로 항상 통과하던 문제. 실제 문서는 `절대 금지` (띄어쓰기 있음) 사용. WHITELIST 정리 + 설명 주석.
- **[Audit Tool] CLI 인자 검증 강화** — `--file`, `--baseline` 옵션의 값 미제공 또는 다음 플래그가 값으로 흡수되는 파싱 결함 수정. 다음 인자가 `--`로 시작하거나 없으면 error + exit(2).
- **[Audit Tool] 에러 처리 일관성** — `collectMetrics` fromHead=false 경로에도 try/catch + exit(2) 추가. fromHead=true 경로와 대칭.
- **[Audit Tool] CP ID 추출 정규식 개선** — `/CP-[A-Z0-9]+/g` → `/CP-[A-Z0-9]+(?![a-z])/g`. "CP-Check" 같은 문자열에서 "CP-C" phantom 매칭하던 문제 해결.
- **[Audit Tool] baseline HEAD 참조** — `writeBaseline`이 working tree가 아닌 git HEAD 커밋 기준으로 파일 읽도록 수정. Do 단계 중간에 baseline 재생성해도 pre-refactor 상태 유지.

### Preservation (Verified)

v0.48.2 → v0.49.0 리팩터링 과정에서 다음이 전부 보존됨 (refactor-audit.js + skill_eval + vais-validate-plugin 3단계 감사):

- **CP IDs** (7 파일 × baseline 전부 보존): ceo 8/8, cto 7/7, cso 4/4, cmo 5/5, cpo 4/4, cfo 3/3, coo 3/3
- **Keyword counts** (≥ baseline): AskUserQuestion / 반드시 / 절대 금지 / Plan 단계 범위 / 필수 문서 / 체크포인트 / SubagentStop
- **Mandatory sections** (11/11 × 7 = 77/77): 최우선 규칙 / 단계별 실행 모드 / Plan 단계 범위 제한 / 필수 문서 / Role / 체크포인트 기반 멈춤 규칙 / Contract / Checkpoint / Context Load / 종료 전 필수 문서 체크리스트 / 작업 원칙
- **Mandatory phrases** (4/4): AskUserQuestion 도구를 호출 / 즉시 자동 실행 / 사용자 선택 = 실행 승인 / 자동 연쇄 진행하지 않
- **Frontmatter sha256**: 7/7 불변 (name/version/description/model/tools 변경 0)
- **CSO `## 배포 승인 여부` 헤더**: 문자열 불변 (gate-check.js:179 `/배포\s*승인\s*여부/i` 정규식 호환)
- **파일 경로**: 7/7 불변 (`agents/{c}/{c}.md`)

### Documentation

- `docs/01-plan/ceo_refactor-clevel-agents.plan.md` (CEO 전략 기획)
- `docs/01-plan/cto_refactor-clevel-agents.plan.md` (CTO 기술 기획, baseline 측정)
- `docs/01-plan/cso_refactor-clevel-agents.plan.md` (CSO Gate C+A 기획)
- `docs/02-design/cto_refactor-clevel-agents.design.md` (파일별 섹션 압축 맵, refactor-audit.js 아키텍처)
- `docs/02-design/cso_refactor-clevel-agents.design.md` (Gate C+A 서브에이전트 병렬 위임 계획)
- `docs/03-do/cto_refactor-clevel-agents.do.md` (Do 실행 로그, 기술 부채 기록)
- `docs/03-do/cso_refactor-clevel-agents.do.md` (CSO 리뷰 결과 + 즉시 수정 내역)
- `docs/04-qa/cto_refactor-clevel-agents.qa.md` (SC-01~SC-13 전부 PASS)
- `docs/04-qa/cso_refactor-clevel-agents.qa.md` (OWASP 10/10 + 품질 92+/100)
- `docs/03-do/ceo_refactor-clevel-agents.baseline.json` (감사 baseline snapshot)

### Technical Debt (Deferred)

- `shared/common-rules.md` 외부 파일 추출 (2차 작업)
- CSO 법적 컴플라이언스 체크리스트 / CMO GTM / CFO 가격책정 프레임워크 외부 추출 (2차 작업)
- refactor-audit.js T1~T6 smoke test 자동화
- `file-specific` 체크를 body 전체 검색으로 개선 (현재 section_headers 기반, 실영향 없음)

## [0.48.3] - 2026-04-08

### Fixed

- **AskUserQuestion 응답 후 자동 실행 규칙 추가** — 사용자가 완료 아웃로의 AskUserQuestion에서 "{추천 C-Level} 진행" 등을 선택해도 에이전트가 "다음 명령어를 입력해주세요" 안내만 출력하고 자동 실행하지 않던 UX 버그 수정. 사용자 선택은 명령어 입력과 동등한 명시적 승인으로 간주.
  - `skills/vais/SKILL.md` 완료 아웃로에 **"3단계: 사용자 응답에 따른 자동 실행 (필수)"** 섹션 신설. 선택별 자동 동작 표(`{추천 C-Level} 진행` → `phases/{c}.md` Read → 즉시 실행 등), 금지 안내 문구("명령어를 입력해주세요" 등), **자동 실행 ≠ phase 자동 연쇄** 구분 명시.
  - `skills/vais/phases/*.md` 7개 파일에 "사용자 응답 후 자동 실행 (필수)" 섹션 append — 각 phase 파일에서 AskUserQuestion 응답 후 자체 참조 경로 제공.
  - `agents/*/c*.md` 7개 파일의 동작 규칙 4·5번 재작성:
    - 기존 `4. 완료 후 다음 스텝을 안내합니다: /vais {c} {다음phase} {feature}` → **"다음 스텝(AskUserQuestion)을 제시하고 사용자 응답 시 즉시 자동 실행. '명령어를 입력해주세요' 안내 금지 — 사용자 선택 = 실행 승인"**
    - 기존 `5. 다음 phase로 자동 진행하지 않습니다` → **"다음 phase로 자동 '연쇄' 진행하지 않음. AskUserQuestion 승인 없는 체이닝만 금지. 사용자의 명시적 선택만 실행 트리거"**
- **영향 범위**: `/vais {c} {phase} {feature}` 실행 후 outro 단계의 UX 흐름. 기존 Plan 범위 제한·CP 멈춤 규칙·SubagentStop 훅·phase 연쇄 금지 등 다른 안전 장치는 전부 보존. frontmatter·파일 경로·CP ID 불변.
- **수정 파일 수**: 15개 (SKILL.md + 7 phases/*.md + 7 agents/*/c*.md)

## [0.48.2] - 2026-04-08

### Added

- **`templates/design.template.md` — Part 4 (Tech Stack Lock)**: 백엔드/프론트엔드/인증·인프라 레이어별 기술 결정 + 도입 금지 기술을 명시하는 빈 placeholder 표. CTO design 단계에서 매 feature마다 채움. **특정 기술 스택을 default로 강요하지 않음** — vais-code 범용성 유지.
- **`templates/design.template.md` — Part 5 (Implementation Contract)**: Router/Service/Repository 레이어 책임 표 + API Contract 표(endpoint/method/req/res/auth/error). do 단계 직전 모호성 제거.
- CTO 외 C-Level용 "(N/A — CTO 전용)" 시각 격리 박스 (`plan.template.md` §0.7 패턴 재사용).

### Changed

- **`templates/design.template.md` 다이어트**: Architecture Options 산문 → 비교 표 1개로 압축, 1.4 화면 흐름도 → 1.3 정보구조도에 통합. 286줄 → 300줄 (순증 +14, ≤15줄 가드 준수).

### Fixed

- **CEO/CTO/SKILL — 완료 아웃로 텍스트 선택지 패턴 자체 금지**: "A. 진행 / B. 다른 / C. 종료" 같은 outro 다음 단계 선택지를 응답 본문에 텍스트로 출력하는 행위를 명시적으로 금지. 자가 점검 패턴에 정규식(`(?m)^[A-D]\.\s`) 추가. plugin marketplace cache의 옛 outro template과 충돌 시 본 규칙이 우선함을 명시.
- `agents/cto/cto.md`에 v0.48.1 패치 누락분(AskUserQuestion 강제 사용 절대 규칙) 동기화 추가.

## [0.48.1] - 2026-04-08

### Fixed

- **CEO/SKILL — AskUserQuestion 강제 사용 규칙 명시**: 선택지가 존재하는 모든 순간에 텍스트 A/B/C/D 나열만 하고 응답을 기다리는 패턴을 금지하고, 반드시 `AskUserQuestion` 도구를 호출하도록 최우선 규칙으로 명시. `agents/ceo/ceo.md`의 absorb CP-1 예시도 동적 선택지 생성 방식으로 수정.

## [0.48.0] - 2026-04-08

### ⚠️ BREAKING CHANGES — Sub-Agent Industry Naming (agent-rename-v2)

20개 sub-agent를 업계 표준 직무명으로 rename. 외부 사용자가 직접 호출하던 에이전트명이 변경됨.

#### 매핑 표

| 이전 (v0.47.x) | 신규 (v0.48.0) | C-Level |
|---------------|---------------|---------|
| `dev-backend` | `backend-engineer` | CTO |
| `dev-frontend` | `frontend-engineer` | CTO |
| `test-builder` | `test-engineer` | CTO |
| `bug-investigator` | `incident-responder` | CTO |
| `deploy-ops` | `release-engineer` | CTO/COO |
| `qa-validator` | `qa-engineer` | CTO |
| `validate-plugin` | `plugin-validator` | CSO |
| `compliance-audit` | `compliance-auditor` | CSO/CFO |
| `code-review` | `code-reviewer` | CSO |
| `perf-benchmark` | `performance-engineer` | COO |
| `sre-ops` | `sre-engineer` | COO |
| `canary-monitor` | `release-monitor` | COO |
| `docs-writer` | `technical-writer` | COO/CTO/CPO |
| `pricing-modeler` | `pricing-analyst` | CFO |
| `cost-analyst` | `finops-analyst` | CFO |
| `retro-report` | `retrospective-writer` | CEO |
| `pm-discovery` | `product-discoverer` | CPO |
| `pm-strategy` | `product-strategist` | CPO |
| `pm-research` | `product-researcher` | CPO |
| `pm-prd` | `prd-writer` | CPO |

#### 마이그레이션 가이드

- 기존 워크플로우에서 sub-agent를 직접 참조한 부분이 있다면 위 매핑 표에 따라 갱신
- `.vais/agent-state.json`에 옛 이름이 캐시되어 있을 수 있음 → 백업 후 초기화 또는 마이그레이션
- C-Level 에이전트(ceo/cpo/cto/cso/cmo/coo/cfo)는 변경 없음
- CTO 워크플로우 호출 방식 변경 없음 — 내부적으로 신규 sub-agent 이름 사용

#### 변경 이유

- v0.47.x의 `sub-agent-rename` 작업은 단어 수만 통일했고 직무 표준화는 다루지 못함
- 마켓플레이스 검색성·외부 사용자 인지도 개선
- Cursor/Copilot 등 호환 도구의 직무 매칭 개선
- 일관된 `{도메인}-{직무 접미사}` 패턴: `-engineer`, `-architect`, `-analyst`, `-auditor`, `-designer`, `-writer`, `-researcher`

#### 영향 범위

- 23 파일 rename (agents/ 20개 + skills/vais/phases/ 3개)
- 52개 파일 내부 참조 일괄 갱신
- `vais.config.json` subAgents/parallelGroups 갱신
- CLAUDE.md / AGENTS.md / README.md 테이블 갱신

## [0.47.1] - 2026-04-07

### Fixed

- **codebase-full-audit (23건 패치)**: v0.47 코드베이스 정합·안전성 감사
  - **frontmatter 정합**: CSO/CPO description에 누락된 sub-agents 추가 (CSO에 compliance-audit/skill-validator, CPO에 ux-researcher/data-analyst). CTO description은 9개 나열 → 그룹 요약. CLAUDE.md Architecture 표에 skill-validator 등재
  - **scripts 견고성**: 11개 스크립트(bash-guard, cp-guard, cp-tracker, doc-validator, doc-tracker, prompt-handler, stop-handler, auto-judge, gate-check, agent-start, agent-stop)에 `uncaughtException`/`unhandledRejection` 글로벌 핸들러 일괄 삽입 → graceful exit
  - **agent-stop 차단 정책 완화**: 문서 누락 시 `exit(1)` 차단 → 기본 경고, `VAIS_STRICT_DOCS=1`로 strict 옵트인
  - **bash-guard 우회 패턴**: ASK 패턴에 `rm -rfoo`, `rm --recursive` 추가 매치
  - **doc-tracker null/미치환 가드**: `endsWith('')` false positive 방지
  - **cp-guard silent fail**: `getAgentStartTime`/`getCheckpoints`의 catch 블록에 `debugLog` 추가
  - **session-start UI 렌더 실패**: stderr 경고 메시지 추가
- **lib/paths.js**: 30s TTL 캐시 → mtime + TTL 하이브리드 (세션 중 vais.config.json 수정 즉시 반영)
- **lib/state-store.js**: `execSync('sleep ...')` → `Atomics.wait` (shell injection 면역)
- **lib/status.js**: `validateFeatureName`이 한글 포함 시 stderr 경고 (회귀 방지)
- **vais.config.json**: `workflow._sot` 메타 키로 PDCA 단계 SoT 명시
- **basic/hooks/hooks.json**: `_purpose` 메타 키로 reference 구조 self-documenting

### Notes

- validate-plugin: 0 errors / 0 warnings (38 agents 인식)
- npm test: 109/109 pass
- Success Criteria 7/7 met
- 산출물: `docs/01-plan` ~ `docs/04-qa/cto_codebase-full-audit.*.md`
- 이월 (다음 사이클): L-I1 (lib 순환 의존 주석), L-I3 (status/memory 단일 락), Minor 9건, frontmatter↔표 자동 검증

## [0.47.0] - 2026-04-07

### Added

- **skill-validator 에이전트** (`agents/cso/skill-validator.md`): VAIS 스킬 디렉토리 + 에이전트 .md frontmatter conformance, description 품질(3rd-person, what+when, 1024자, 트리거 키워드), progressive disclosure 검증. 구체적 before/after 수정안 제시. CSO Gate B에서 validate-plugin과 분기 사용
- **`scripts/skill_eval/`**: Apache 2.0 attribution 하에 Anthropic skill-creator 흡수 (`utils.py`, `quick_validate.py`)
- **`NOTICE`**: 제3자 라이선스 attribution 파일 신설
- **CSO Gate B 분기 표**: 플러그인 전체 → validate-plugin / 개별 skill·agent → skill-validator 판단 규칙

### Changed

- **C-Level "CEO 추천" 블록 → AskUserQuestion 강제** (`skills/vais/phases/{cso,cto,cpo,cmo,coo,cfo}.md` + `agents/ceo/ceo.md` CP-L2): 텍스트 A/B/C/D 코드 블록만 출력하고 멈추던 패턴을 제거. 요약 블록 출력 후 반드시 AskUserQuestion 도구를 호출하도록 옵션 명세 추가
- **CSO 체크포인트 separator 길이 두 배**: 38자 → 76자로 가독성 개선

### Fixed

- C-Level phase 완료 시 사용자가 텍스트만 받고 도구 호출 없이 멈추던 UX 회귀

## [0.46.0] - 2026-04-07

### Added

- **CTO plan PRD 소비형 + CP-0 체크포인트** (`cto-plan-prd-consumption`): CTO plan을 CPO PRD(`docs/03-do/cpo_{feature}.do.md`) 입력 기반으로 재정의. PRD 부재/부실 시 CP-0 체크포인트로 4 옵션(CPO먼저/강행/직접제공/중단) 제시. 책임 경계 명확화(CPO=What, CTO=How)와 User Sovereignty 원칙 준수
- **`vais.config.json > gates.cto.plan`**: `requirePrd` (ask/strict/skip) + `completenessThreshold` (기본 6) 신설. 기본값 `ask`로 마이그레이션 무영향
- **`templates/plan.template.md > 0.7 PRD 입력 (CTO 전용)`** 섹션: PRD 경로/완성도/핵심 결정 추출 또는 강행 모드 사유 기록

### Fixed

- **CTO 체크포인트 출력 표 렌더링 (F8)**: CP-1/CP-D/CP-G/CP-2/CP-Q 5개 출력 템플릿의 마크다운 표가 ` ``` ` 펜스 코드 블록 안에 있어 monospace 텍스트로 표시되던 문제 수정. 펜스 밖으로 분리하여 정상 렌더링
- **CTO 체크포인트 도구 호출 강제 (F9)**: CP-D 등에서 텍스트 출력만으로 사용자 응답을 갈음하던 문제 수정. `agents/cto/cto.md` 최우선 규칙에 "AskUserQuestion 도구 호출 필수, 텍스트 출력으로 갈음 금지" 명시 + 모든 CP 섹션 말미에 강제 안내

### Changed

- **`agents/cto/cto.md`**: CP-0 신설(라인 204+), Checkpoint 표에 CP-0 행 추가, Context Load에 L0(PRD 검사) 추가, PDCA Plan 행 본문 보강
- **`agents/cpo/cpo.md`**: 핸드오프 안내 1줄 — `다음: /vais cto plan {feature}` (CTO PRD 자동 사용 안내)

## [0.45.2] - 2026-04-06

### Fixed

- **session-start 버전 플레이스홀더 치환**: `output-styles/vais-default.md`의 `v{version}` 플레이스홀더가 치환되지 않아 응답 하단 리포트에 옛 버전(v0.17.0 등)이 출력되던 문제 수정. `hooks/session-start.js`에서 styleBody 주입 시 현재 버전으로 치환

## [0.45.1] - 2026-04-06

### Fixed

- **SKILL.md 경로 변수 오류 수정**: `${CLAUDE_SKILL_DIR}` → `${CLAUDE_PLUGIN_ROOT}` — 존재하지 않는 변수 참조로 phase/utils 파일을 읽지 못해 에이전트 체크포인트(CP) 기반 A/B/C 선택지가 동작하지 않던 버그 수정

## [0.45.0] - 2026-04-06

### Added

- **CEO 동적 라우팅**: 하드코딩 파이프라인(CPO→CTO→CSO→CMO→COO→CFO) 제거, CEO가 피처 성격 + 산출물 상태 기반으로 다음 C-Level 동적 판단
- **C-Level 완료 후 CEO 추천**: 모든 C-Level phase 완료 시 CEO가 다음 단계를 추천하는 아웃로 트리거
- **config dependencies 맵**: `launchPipeline.dependencies`로 C-Level 간 의존성 선언 (CEO 판단 참조용)

### Changed

- `vais.config.json`: `launchPipeline.order` → `routing: "dynamic"` + `dependencies`
- `agents/ceo/ceo.md`: 서비스 런칭 모드 전면 교체, CP-L2 추천 형식, Full-Auto 동적 판단
- `skills/vais/SKILL.md`: 아웃로 템플릿에 CEO 추천 형식 적용
- `lib/core/state-machine.js`: `getNextPipelineRole` @deprecated 표시

## [0.44.2] - 2026-04-06

### Fixed

- **stop-handler/get-context**: 다음 단계 안내에 C-Level role prefix 누락 수정 (`/vais design` → `/vais cto design`)
- **plan.template**: 다음 단계 안내 커맨드 형식 수정 (`/vais cto design {feature}`)

## [0.44.1] - 2026-04-06

### Fixed

- **checkpoint-manager**: `stableStringify`로 해시 결정성 보장 + checkpoint ID 검증으로 경로 순회 방지
- **loop-breaker**: A→B→A 핑퐁 감지 알고리즘 교체 (tail 역순 2-step 카운팅) + feature reset 시 관련 카운터 정리
- **state-machine**: feature/role 입력 검증 + 미등록 guard 명시적 에러 + NaN 날짜 방어
- **state-store**: CPU 스핀 대기 → `execSync sleep` 전환 + unlock ENOENT 구분
- **migration**: try-catch 3단계 분리 (read/parse/write) + orphan tmp 파일 정리
- **gate-manager**: unmet 메트릭 필터 로직 버그 수정 (`evaluateCondition` 재평가)
- **template-validator**: 섹션 매칭 워드 바운더리 적용 (오탐 방지)
- **feature-manager/trust-engine/status**: NaN 방어 + 입력 검증 추가
- **.gitignore**: `references/` 패턴 간소화

## [0.44.0] - 2026-04-05

### Added

- **bkit-level 실행 제어 인프라 6-Phase 구축** — 17개 신규 모듈 (3,388 LOC)
  - `lib/core/`: 2-Level 선언적 FSM (pipeline + phase), atomic state-store, v2→v3 마이그레이션
  - `lib/quality/`: 7-gate pass/retry/fail 매니저, 템플릿 필수 섹션 검증
  - `lib/control/`: L0-L4 자동화 컨트롤러, SHA-256 체크포인트, 4-rule 루프 방지, 6-rule 폭발 반경, 6-component 신뢰 엔진
  - `lib/pdca/`: Do-lock 피처 매니저, C-Level별 필수 CP (CTO 4/CEO 4/CSO 3), Context Anchor, Decision Record
- **status.js FSM 통합** — transitionPhase/getAvailableTransitions/ensureMigrated 추가 (기존 18개 export 하위호환)
- **vais.config.json** — automation (L0-L4 레벨, 게이트 타임아웃) + guardrails (루프 방지, 폭발 반경) 섹션 추가

## [0.43.3] - 2026-04-05

### Added

- **Plan 단계 구현 금지 규칙** — 7개 C-Level 에이전트에 "⛔ Plan 단계 범위 제한" 섹션 추가
  - Plan에서는 `docs/01-plan/` 산출물만 작성, 프로덕트 파일 생성·수정은 Do에서만 허용
  - CLAUDE.md Mandatory Rule #12 추가: "Plan은 결정, Do는 실행"
  - Plan/Design 템플릿 상단에 범위 경고 추가
- **skill-creator 유틸리티** — Anthropic 공식 skill-creator 스킬 핵심 가이드를 VAIS 유틸리티로 흡수
  - `skills/vais/utils/skill-creator.md` 신규 (SKILL.md 구조, Progressive Disclosure, Description 최적화)
  - SKILL.md 유틸리티 테이블에 skill-creator 행 등록

### Changed

- **README 현행화** — 진입점 2→3가지, 조직도 정식 이름, 유틸리티 목록 추가, 버전 히스토리·트러블슈팅 제거
- **guide.html 현행화** — 버전 v0.43.3, 조직도 정식 이름, 유틸리티 명령어 목록 동기화
- **vendor/README** — 버전 v0.43.3 동기화

## [0.43.2] - 2026-04-05

### Fixed

- **design phase mandatory 승격** — C-Level 간 위임 시 PDCA 단계 누락 방지
  - `vais.config.json`: mandatoryPhases에 design 추가 (plan, do, qa → plan, design, do, qa)
  - `agents/cto/cto.md`: design 산출물을 선택→필수로 변경
  - `agents/ceo/ceo.md`: C-Level 위임 시 PDCA 순차 호출 규칙 신설 (전체 위임 금지)
  - `skills/vais/phases/*.md` (7개): mandatory phase 스킵 금지 로직 + 경고 메시지 추가
  - `CLAUDE.md`: Mandatory Rule #2에 스킵 금지 + 순차 별도 호출 규칙 추가

## [0.43.1] - 2026-04-05

### Changed

- **하위 에이전��� 18개 2단어 kebab-case 리네이밍** — 단일 단어 에이전트를 `{수식어}-{역할}` 패턴으로 통일
  - architect→infra-architect, backend→dev-backend, frontend→dev-frontend, benchmark→perf-benchmark
  - canary→canary-monitor, compliance→compliance-audit, copywriter→copy-writer, database→db-architect
  - design→ui-designer, devops→deploy-ops, growth→growth-analyst, investigate→bug-investigator
  - qa→qa-validator, retro→retro-report, security→security-auditor, seo→seo-analyst, sre→sre-ops, tester→test-builder
  - C-Level 에이전트 참조, vais.config.json, 스킬, 스크립트, 문서 일괄 수정

## [0.43.0] - 2026-04-05

### Added

- **단계별 실행 모드** — 모든 C-Level 에이전트가 단일 phase만 실행 후 멈춤
  - `/vais cto plan my-feature` → plan만 실행 → CP에서 멈추고 사용자 확인
  - `/vais cto my-feature` → status 기반 다음 phase 판별 → 사용자에게 확인 후 실행
  - phases/*.md 7개: `$1`에서 phase 파싱 로직 추가
  - agents/*.md 7개: "단계별 실행 모드" 최우선 규칙 추가

- **bkit 수준 CP 양식 도입** — 체크포인트에서 풍부한 피드백 제공
  - Plan CP: Executive Summary + Context Anchor 테이블 + 3옵션(에이전트/산출물/적합 상황)
  - Design CP: 3가지 아키텍처 비교표 (복잡도/유지보수성/파일수/리스크)
  - Do CP: Decision Record Chain + 실행 계획 + 예상 파일수/변경량 + Success Criteria
  - QA CP: 검증 축별 일치율 + 심각도별 이슈 + Success Criteria 평가 (Met/Partial/Not Met)
  - 모든 CP: 응답에 직접 출력 필수 (파일에만 저장 금지)

### Changed

- SKILL.md: 액션 형식 `[phase] [feature]` 반영, 유틸리티 목록 현행화
- 종료 전 필수 문서 체크리스트를 phase별로 변경 (전체 → 현재 phase만 필수)

### Removed

- `skills/vais/utils/` 8개 파일 삭제 (에이전트로 흡수 완료): analyze-cost, deploy, growth-audit, license-check, pricing, report, test, write-docs

---

## [0.42.1] - 2026-04-05

### Changed

- **refactor(references)**: references 3파일 에이전트/유틸로 흡수 — 죽은 문서 제거
  - `gstack-ethos.md` → CLAUDE.md Rule 9-11 (완전성/탐색우선/사용자주권)
  - `mcp-builder-guide.md` → `skills/vais/utils/mcp-builder.md` 신규 유틸
  - `skill-authoring-guide.md` → `validate-plugin.md` + `absorb-analyzer.md` 분배
  - `ceo.md` absorb 모드 Context Load 참조 경로 수정

---

## [0.42.0] - 2026-04-05

### Added

- **feat(absorb)**: Anthropic 공식 스킬 17개 흡수 — 5건 absorb/merge + 12건 reject
  - `skill-creator` → `references/skill-authoring-guide.md` eval 루프 + description 최적화 방법론 추가
  - `mcp-builder` → `references/mcp-builder-guide.md` MCP 서버 빌드 가이드 신규 생성
  - `webapp-testing` → `agents/cto/tester.md` Playwright E2E 베스트 프랙티스 추가
  - `frontend-design` → `agents/cto/design.md` 프론트엔드 미학 가이드라인 + 안티패턴 추가
  - `doc-coauthoring` → `agents/coo/docs-writer.md` 3-Stage 구조화 문서 작성 워크플로우 추가
  - 12건 reject: claude-api(기존재), Office 도구(docx/pdf/pptx/xlsx), 도메인 외(art/brand/canvas/theme/web-artifacts/slack-gif/internal-comms)

---

## [0.41.1] - 2026-04-05

### Changed

- **refactor(agents)**: 37개 에이전트 frontmatter description을 영어 3인칭 + "Use when:" 형식으로 정규화
  - 실행 에이전트 "직접 호출 금지" Triggers 라인 제거, C-Suite Triggers 키워드 유지
  - CEO/CTO/CSO `## 역할` → `## Role` 영어 요약 변환
- **docs**: CLAUDE.md, AGENTS.md, README.md 에이전트 테이블 Role 열 영어 동기화
  - README.md 누락 하위 에이전트 보충 + 에이전트 수 21→37개 갱신

---

## [0.41.0] - 2026-04-05

### Added

- **feat(absorb)**: Claude Code 공식 best practices 흡수
  - `references/skill-authoring-guide.md` — 스킬/에이전트 작성 가이드라인 신규 생성
  - SKILL.md description을 3인칭 영어 + "Use when:" 형식으로 개선
  - CEO absorb 모드에 `references/_inbox/` 컨벤션 도입 (raw 파일 드롭 → 흡수 → 삭제)
  - absorb PDCA 문서에 Cleanup 단계 추가
  - absorption-ledger에 3건 기록

---

## [0.40.1] - 2026-04-05

### Changed

- **docs(guide)**: guide.html 에이전트·스킬 현행화 반영
  - 버전 v1.0→v0.40.0, 에이전트 25→37개 테이블 갱신
  - Phase 스킬 13개 + Utility 스킬 13개 섹션 추가
  - 유틸리티 명령어 3→10개로 확장
  - C-Suite 조직도 전체 서브에이전트 반영

### Removed

- 이전 피처 산출물 21개 파일 정리 (plan/design/do/qa/report)

---

## [0.39.1] - 2026-04-04

### Changed

- **naming**: 피처명 생성 규칙 개선 — 단어 1개 금지, 의도 기반 2~4단어 kebab-case 패턴 도입
  - `skills/vais/SKILL.md`: 좋은/나쁜 예시, `{대상}-{행위}` 패턴, 한→영 변환 가이드
  - `agents/cto/cto.md`: Feature명 생성 규칙 섹션 신설 (변환 예시 5개)
  - `agents/ceo/ceo.md`: Input 설명에 2~4단어 규칙 명시
  - `CLAUDE.md`: File Conventions 예시를 multi-word로 교체

---

## [0.39.0] - 2026-04-04

### Added

- **agents**: gstack v0.14.5에서 4개 에이전트 흡수
  - `investigate` (CTO) — 체계적 디버깅, Iron Law: 근본 원인 없이 수정 금지
  - `canary` (COO) — 배포 후 카나리 모니터링 (curl/API 기반)
  - `benchmark` (COO) — 성능 벤치마크 + 회귀 감지
  - `retro` (CEO) — 엔지니어링 회고 + 학습 추출
- **security.md**: 런타임 안전 가드레일, Secrets Archaeology, CI/CD·AI/LLM 보안 항목 추가
- **code-review.md**: SQL Safety, LLM Trust Boundary, 조건부 Side-Effect 패턴 추가
- **references/gstack-ethos.md**: gstack 3원칙 참조 문서

### Changed

- **absorption-ledger**: `.vais/` → `docs/` 이전 (git 추적 가능)
- **CEO**: investigate/retro 라우팅, CSO↔CTO 루프에서 investigate 에스컬레이션
- **CTO**: investigate 자동 호출 조건 4가지 (QA 2회 실패, 빌드 실패, CSO 수정 실패, 사용자 요청)
- **COO**: canary/benchmark 서브에이전트 위임 체계

---

## [0.38.3] - 2026-04-04

### Fixed

- **agent-start**: VALID_ROLES에 `code-review` 에이전트 추가 (Gate C 신설 동기화 누락)
- **agent-stop**: observability와 doc 검증 독립 분리 — exit(1) 도달 보장
- **state-writer**: `_save()`에서 `atomicWriteSync()` 적용 (동시 접근 안전성)
- **doc-tracker**: `main()` 내부 들여쓰기 정규화

### Changed

- **CSO 리뷰 문서**: 2차 전체 리뷰 (Gate A+B+C) 갱신 — PASS

---

## [0.38.1] - 2026-04-03

### Fixed

- **README**: CSO 하위 에이전트 code-review 누락 반영 — 조직도, 테이블, 프로젝트 구조 갱신
- **README**: 에이전트 총 개수 20→21개 수정

---

## [0.36.1] - 2026-04-03

### Fixed

- **absorb-evaluator**: path traversal 취약점 수정 (`_assertWithinBoundary` 추가)
- **absorb-evaluator**: 코드 블록 카운트 `Math.floor()` 적용 (홀수 fence 오류)
- **absorb-evaluator**: ledger record 크기 제한 (10KB) 추가

### Changed

- **CLAUDE.md**: 버전 동기화, `basic/` 패턴 참고용 명시 및 리뷰 제외 규칙 추가
- **commit.md**: 버전 일괄 반영 대상 5개 파일 구체적 명시, 불일치 시 커밋 중단 규칙

---

## [0.36.0] - 2026-04-03

### Added

- **absorb-mcp**: absorb 워크플로우에 MCP 흡수 경로 추가
- **absorb-analyzer**: 6단계 MCP 심화 분석 (도구성/래핑 가능성/독립성/재사용성)
- **absorb-evaluator**: `mcpCandidate` 플래그 + `_assessMcpFit` 등 4개 private 메서드
- **CEO absorb Do**: `absorb-mcp` action 분기 (vendor/ 배치 + mcp/ JSON 생성)
- **templates/mcp-server.template.json**: MCP 서버 JSON 템플릿

---

## [0.35.0] - 2026-04-03

### Added

- **basic/**: 하네스 엔지니어링 최소 참조 구조 (CLAUDE.md, agents, skills, hooks, scripts, memory, templates, src)
- **basic/.mcp.json**: MCP 서버 설정 템플릿

---

## [0.33.3] - 2026-04-03

### Fixed

- **bash-guard**: `rm -rf /`, `rm --recursive` BLOCKED 목록 추가 — OWASP A03
- **phase-transition**: CLI `from`/`to` 인자 화이트리스트 검증 추가 — OWASP A01/A08
- **agent-start**: CLI `role` 인자 화이트리스트 검증 추가 — OWASP A01/A08
- **webhook**: `isPrivateHost()` 사설 IP 차단 로직 추가 — OWASP A10 (SSRF)
- **agents/pm-***: `disallowedTools` 필드 추가 (pm-discovery/strategy/research/prd) — Gate B

---

## [0.25.0] - 2026-04-01

### Changed

- **SKILL.md** — 체이닝 문법(`:` 순차, `+` 병렬) 제거. 에이전트 자율 위임 구조로 전환
- **README** — 전면 재작성. GitHub docs 스타일, 체이닝 섹션 제거, Command Format / Executive Roles 구조 정비

### Removed

- 체이닝 파싱 섹션 (`## 체이닝 파싱`, `## 병렬 에이전트 매핑`)
- 체이닝 액션 예시 (`ceo:cpo:cto`, `ceo:cto`, `plan:design:architect`, `frontend+backend`)

---

## [0.24.0] - 2026-04-01

### Added

- **CPO 에이전트 신설** (`agents/cpo.md`) — 제품 방향 + PRD 생성 + pm sub-agents 오케스트레이션
- **CFO 에이전트 stub** (`agents/cfo.md`) — 재무/ROI 분석 역할 예약
- **COO 에이전트 stub** (`agents/coo.md`) — 운영/CI/CD 역할 예약
- **seo sub-agent** (`agents/seo.md`) — CMO에서 분리된 SEO 감사 전용 에이전트
- **security sub-agent** (`agents/security.md`) — CSO Gate A 전용 OWASP 체크리스트 에이전트
- **validate-plugin sub-agent** (`agents/validate-plugin.md`) — CSO Gate B 전용 플러그인 검증 에이전트
- **phases/cpo.md / cfo.md / coo.md** — 각 C-Suite phase 실행 파일

### Changed

- **CMO v2.0** (`agents/cmo.md`) — 인라인 SEO 로직 제거, seo sub-agent 위임 패턴으로 교체
- **CSO v2.0** (`agents/cso.md`) — 인라인 OWASP/plugin 로직 제거, security/validate-plugin sub-agent 위임으로 교체
- **CEO** (`agents/ceo.md`) — CPO/CFO/COO 위임 테이블 추가, `ceo:cpo:cto` 체이닝 지원
- **SKILL.md** — cpo/cfo/coo 액션 추가, `ceo:cpo:cto` 체이닝 예시 추가
- **README** — v0.24.0 기준 전체 리뉴얼 (C-Suite 계층 다이어그램, 에이전트 표, 마이그레이션 가이드)
- **Stop hooks** — 모든 에이전트 `${CLAUDE_PLUGIN_ROOT:-$(pwd)}` fallback 적용 (개발 환경 호환)

### Removed

- `skills/vais-seo/` — 독립 스킬 제거, `agents/seo.md`로 통합
- `skills/vais-validate-plugin/` — 독립 스킬 제거, `agents/validate-plugin.md`로 통합
- `agents/manager.md` — deprecated 에이전트 완전 삭제
- `skills/vais/phases/manager.md` — deprecated phase 파일 삭제
- `skills/vais/phases/auto.md` — deprecated phase 파일 삭제

---

## [0.23.0] - 2026-04-01

### Added

- **C-Suite 아키텍처 v2.0** — 6-레이어 플랫폼 아키텍처 (Phase 1 + Phase 2)
  - `agents/cto.md` — CTO 에이전트 (manager 역할 계승 + 오케스트레이션)
  - `agents/ceo.md` — CEO 에이전트 (비즈니스 전략 + Reference Absorption 지휘)
  - `agents/cmo.md` — CMO 에이전트 (마케팅 + SEO 감사 통합)
  - `agents/cso.md` — CSO 에이전트 (보안 Gate A + 플러그인 검증 Gate B)
  - `skills/vais/phases/cto|ceo|cmo|cso|absorb.md` — 각 C-Suite 워크플로우 지침
- **lib/observability/** — Layer 4 State/Event 모듈
  - `state-writer.js` — `.vais/agent-state.json` 실시간 에이전트 상태 관리
  - `event-logger.js` — `.vais/event-log.jsonl` 감사 로그 (append-only JSONL)
  - `schema.js` — 이벤트 타입 상수 + 페이로드 스키마
  - `rotation.js` — 로그 로테이션 유틸
- **lib/absorb-evaluator.js** — Reference Absorption 평가 엔진
  - checkDuplicate / checkOverlap / assessQuality / assessFit / evaluate / record
  - `docs/absorption-ledger.jsonl` append-only 기록
- **scripts/** — Hook 호출 CLI 래퍼
  - `agent-start.js`, `agent-stop.js`, `phase-transition.js`
- **hooks/events.json** — 이벤트 스키마 문서 (MCP/대시보드 소비용)
- **package.json** — Claude plugin 메타데이터 (`claude-plugin` 필드)

### Changed

- `vais.config.json` → v2.0.0 플랫폼 버전 + `cSuite`, `observability`, `plugin`, `mcp` 섹션 추가
- `hooks/hooks.json` — SubagentStart/Stop 이벤트 훅 추가
- `agents/manager.md` — deprecated redirect → CTO
- `skills/vais/phases/auto.md` — deprecated redirect → CTO
- `skills/vais-seo/SKILL.md` — deprecated redirect → CMO (`/vais cmo`)
- `skills/vais-validate-plugin/SKILL.md` — deprecated redirect → CSO (`/vais cso`)
- `skills/vais/SKILL.md` — cto/ceo/cmo/cso/absorb 액션 추가, manager/auto deprecated 처리

## [0.22.0] - 2026-03-26

### Added

- **vais-seo v2: Clean Architecture 리팩토링** — 단일 seo-audit.js(738줄)를 카테고리별 모듈로 분리
  - `scripts/seo-helpers.js` — 공유 상수/헬퍼 (circular dependency 해결)
  - `scripts/seo-scoring.js` — 카테고리별 가중치 기반 점수 엔진 (100점 만점)
  - `scripts/auditors/html-audit.js` — A~K 기존 카테고리
  - `scripts/auditors/nextjs-audit.js` — Next.js 메타데이터 검사
  - `scripts/auditors/crawlability.js` — **L. 크롤러 접근성** (return null, 인증 게이트, 리다이렉트 탐지)
  - `scripts/auditors/ssr-analysis.js` — **M. SSR/CSR 렌더링 분석** (use client, dynamic ssr:false, Suspense)
  - `scripts/auditors/web-vitals.js` — **N. Core Web Vitals 힌트** (next/image, CLS, 폰트)
  - `scripts/auditors/i18n-seo.js` — **O. 국제화 SEO** (hreflang, alternates, locale)
- **SKILL.md**: 16개 카테고리(A~O) + 점수 시스템 문서화

## [0.21.0] - 2026-03-26

### Added

- **인터랙티브 패턴 보강** — 11개 phase 파일에 multiSelect, preview, scope 패턴 추가
  - **multiSelect**: plan(MVP 기능), frontend(컴포넌트), qa(이슈 선택), init(피처 선택) — 4개 phase
  - **preview**: design(설계안 구조), plan(UI 라이브러리), architect(DB 설정), commit(버전 diff) — 4개 phase
  - **scope**: frontend(모듈 범위), backend(API 그룹), qa(검사 범위) — 3개 phase
  - **신규 AskUserQuestion**: backend(구현 승인), manager(영향 확인), next(다음 단계), status(액션 실행) — 4개 phase
  - 모든 신규 패턴에 auto 모드 호환 (기본값 자동 선택)
- **PDCA 문서**: interactive-patterns Plan/Design/Analysis/Report

## [0.20.2] - 2026-03-26

### Changed

- **review → qa 롤백** — `review`보다 `qa`가 더 직관적이라는 판단
  - Agent: `review` → `qa`
  - Phase: `review` → `qa`
  - 문서 경로: `docs/04-review/` → `docs/04-qa/`

## [0.20.1] - 2026-03-26

### Changed

- **Agent 리네이밍** — 도메인 중심 명명으로 통일 (manager만 역할자 유지)
  - `designer` → `design`
  - `builder` → `architect`
  - `frontender` → `frontend`
  - `backender` → `backend`
  - `reviewer` → `review`
- **Phase 리네이밍** — 약어를 풀네임으로 변경
  - `infra` → `architect`
  - `fe` → `frontend`
  - `be` → `backend`
  - `qa` → `review`
- **체이닝 문법 변경** — `/vais frontend+backend`, `/vais plan:design:architect`
- **전체 참조 업데이트** — vais.config.json, AGENTS.md, README.md, SKILL.md, phase 파일, 스크립트, 테스트 등 25+ 파일

## [0.20.0] - 2026-03-26

### Added

- **SessionStart Progress Bar** — 피처 진행률을 시각적 바로 표시 (`lib/ui/progress-bar.js`)
- **SessionStart Workflow Map** — 7단계 워크플로우를 화살표 체인으로 시각화 (`lib/ui/workflow-map.js`)
- **Output Style 자동 주입** — `vais-default.md`를 SessionStart에서 자동 주입 (SSoT)

### Changed

- **SessionStart hook 모듈화** — `buildReportRule()` 하드코딩 제거, thin orchestrator로 리팩토링
- **에러 격리 강화** — Progress Bar, Workflow Map, Output Style 각각 독립 try-catch

---

## [0.19.1] - 2026-03-25

### Fixed

- **commit phase 확인 누락 방지** — 버전 범프 불필요(None) 판단 시에도 반드시 AskUserQuestion으로 사용자 확인 필수 규칙 추가

---

## [0.19.0] - 2026-03-25

### Changed

- **에이전트 리네이밍** — 역할 기반 `-er` 패턴으로 통일
  - `infra-dev` → `builder`
  - `frontend-dev` → `frontender`
  - `backend-dev` → `backender`
  - `qa` → `reviewer`
- **agent .md 변경이력 제거** — 토큰 절약 (AGENTS.md 포함)
- 전체 참조 일괄 업데이트: vais.config.json, SKILL.md, AGENTS.md, README, phase 파일, output-styles

---

## [0.18.1] - 2026-03-25

### Added

- **commit phase에 자동 semver 판단 + 버전 일괄 반영** — 커밋 전 변경 규모를 분석하여 major/minor/patch 제안, 7곳 버전 참조 일괄 업데이트

---

## [0.18.0] - 2026-03-25

### Added

- **PDCA 문서 퀄리티 대폭 개선** — bkit 수준의 문서 구조 달성
  - Plan 템플릿: Executive Summary, Context Anchor, Success Criteria, Impact Analysis 추가
  - Design 템플릿: Architecture Options (3안 비교), Session Guide (Module Map) 추가
  - QA 템플릿: Architecture/Convention Compliance, Success Criteria Evaluation 추가
  - Report 템플릿/phase 신규 생성 — Value Delivered, Keep/Problem/Try 회고
- **Phase 간 컨텍스트 연결 메커니즘**
  - Plan: Checkpoint 1 (요구사항 확인) + Checkpoint 2 (명확화 질문)
  - Design: Upstream Context Loading + Checkpoint 3 (설계안 선택) + Session Guide 생성
  - FE/BE: Upstream Context Loading + Code Comment Convention (`// Design Ref:`, `// Plan SC:`)
  - QA: Checkpoint 5 (리뷰 결정) + Architecture/Convention 검증 + Success Criteria 평가
- **output-style 미적용 수정** — plugin.json `outputStyles` 필드 복원, SessionStart hook 하단 리포트 주입
- **report 액션 등록** — `/vais report {feature}` 워크플로우 지원

### Changed

- 모든 템플릿 버전을 v0.18.0으로 통일
- `vais.config.json` phases 배열에 `"report"` 추가, phaseNames에 `"보고서"` 추가

---

## [0.17.0] - 2026-03-25

### Changed

- 버전 범프 (0.16.1 → 0.17.0)

---

## [0.16.1] - 2026-03-24

### Fixed

- **버전 불일치 수정** — `vais.config.json`이 0.15.0으로 뒤처져 있던 문제 수정
- **전체 버전 통일** — 모든 파일의 버전 참조를 0.16.1로 일괄 업데이트

---

## [0.16.0] - 2026-03-23

### Added

- **SEO Audit Next.js 강화** — `scripts/seo-audit.js`에 Next.js `generateMetadata` API 검사 추가 (~250줄)
  - `auditNextJSMetadata()`, `auditStaticMetadataFields()`, `auditGenerateMetadataPattern()`, `auditViewportExport()`, `auditMetadataBase()`, `auditNextJSFileMetadata()` 함수 추가
  - Next.js 메타데이터 생성 패턴 및 정적 메타데이터 필드 자동 검사
- **SEO Audit 테스트** — `tests/seo-audit.test.js` 신규 작성 (35개 테스트, 9개 suite)
  - SEO Audit 함수 검증 및 에러 핸들링 테스트
- **Designer Agent 디자인 크리틱 추가** — `agents/designer.md` v2.1.0
  - 시니어 디자이너 관점 UI 코드 리뷰 (7개 관점: Visual Hierarchy, Spacing, Typography, Color, Consistency, Accessibility, Feedback & States)
- **Design Phase 보강** — `skills/vais/phases/design.md`에 Part 4: Design Review 추가 (Steps 12-16)
  - UI 코드 리뷰 및 디자인 크리틱 통합
- **QA Agent Expert Code Review 추가** — `agents/qa.md` v1.1.0
  - Google Staff Engineer(L7) 관점 심층 코드 크리틱 (8개 관점)
- **QA Phase 보강** — `skills/vais/phases/qa.md`에 Step 5.5: Expert Code Review 추가
- **QA Report 생성** — `docs/04-qa/vais-code.md` — 전체 QA 보고서

### Changed

- **SEO Audit 확장성 개선** — 기존 기본 SEO 검사에서 Next.js 특화 검사로 확장
- **Design/QA 단계 깊이 강화** — UI 코드 크리틱과 전문가 코드 리뷰 프로세스 추가

---

## [0.15.0] - 2026-03-20

### Changed (Breaking)

- **9→6단계 워크플로우 리스트럭처링**
  - research + plan → **plan** (아이디어 탐색, MVP 범위, 요구사항, 정책, 코딩 규칙 통합)
  - ia + wireframe + design → **design** (IA + 와이어프레임 + UI 설계 통합)
  - check + review → **qa** (Gap 분석 + 코드 리뷰 + 보안 + QA 통합)
  - 문서 경로: `docs/01-plan/`, `docs/02-design/`, `docs/03-infra/`, `docs/04-qa/`
- **에이전트 팀 재편**
  - manager + tech-lead → **manager** (Plan 실행 + 전체 오케스트레이션 + Gate 판정)
  - reviewer → **qa** (Gap + 리뷰 + 보안 + 테스트 통합)
  - `agents/tech-lead.md`, `agents/reviewer.md` 삭제
- **Gate 2→4개 확장** — plan, design, infra, fe 각 단계 완료 시 바이너리 체크리스트 판정
- **설계 병렬화 제거** — design 단계에서 UI+DB 병렬 실행 제거. DB는 infra 단계에서 처리

### Added

- **infra 단계** — DB 스키마, 마이그레이션, ORM, 환경변수, 프로젝트 설정 담당
- **infra-dev 에이전트** (`agents/infra-dev.md`) — infra 단계 전담
- **qa 에이전트** (`agents/qa.md`) — QA 단계 전담 (리턴 경로 포함)
- **Interface Contract** — Gate 2에서 Manager가 Plan(데이터 모델) + Design(화면-데이터) 합성 → API 스펙 확정
- **QA 리턴 경로** — QA 산출물에 `target agent + fix_hint + return_to` 포함. Manager가 라우팅
- **Manager 컨텍스트 위생** — 매 단계 산출물 파일 저장. Gate 판정 시 해당 단계 산출물 + 체크리스트만 로드
- **수정 체이닝 테이블** — UI/레이아웃, 스타일, 기능 변경, 정책 변경, 데이터 변경 등 유형별 최적 체이닝 경로
- `templates/infra.template.md`, `templates/qa.template.md` 신규 생성
- `skills/vais/phases/infra.md`, `skills/vais/phases/qa.md` 신규 생성

### Removed

- `agents/tech-lead.md` — manager에 흡수
- `agents/reviewer.md` — qa로 대체
- `skills/vais/phases/research.md` — plan에 흡수
- `skills/vais/phases/ia.md` — design에 흡수
- `skills/vais/phases/wireframe.md` — design에 흡수
- `skills/vais/phases/check.md` — qa에 흡수
- `skills/vais/phases/review.md` — qa에 흡수
- `templates/research.template.md`, `ia.template.md`, `wireframe.template.md`, `db.template.md`, `check.template.md`, `review.template.md`

---

## [0.14.1] - 2026-03-19

### Fixed

- **[CRITICAL] bash-guard 테스트/코드 패턴 통합** — 테스트가 패턴을 인라인 복사하던 구조에서 실제 스크립트의 `checkGuard()` 함수를 import하도록 리팩토링. 패턴 불일치로 인한 보안 취약점 해소
- **[CRITICAL] Feature name path traversal 방지** — `validateFeatureName()` 추가. `../evil`, `path/traversal` 등 경로 탐색 문자 차단. 허용: 한글, 영문, 숫자, `-`, `_`
- **[CRITICAL] 원자적 파일 쓰기** — `status.js`, `memory.js`에서 `writeFileSync` → `tmp + rename` 패턴으로 전환. 동시 세션에서의 데이터 손실 방지
- **Memory maxEntries 제한** — `addEntry()` 시 `vais.config.json`의 `maxEntries`(기본 500) 초과분 자동 삭제
- **Memory ID 충돌 방지** — 순차 번호(`m-001`)에서 타임스탬프+랜덤 기반(`m-{ts}-{hex}`)으로 전환
- **Config cache TTL** — 무한 캐싱에서 30초 TTL로 변경. 세션 중 설정 파일 변경 시 자동 반영
- **Webhook 재시도 + URL 검증** — 1회 재시도 로직 추가, URL 사전 검증, 프로토콜 감지를 URL.protocol 기반으로 개선
- **debug.js** — 로그 쓰기 실패 시 stderr 경고 출력 (기존: 무시)
- **io.js** — stdin 접근 에러와 JSON 파싱 에러를 구분하여 stderr에 원인 표시
- **paths.js resolveDocPath** — 미치환 템플릿 변수(`{xxx}`) 잔존 시 빈 문자열 반환
- **generate-dashboard.js** — `escapeHtml`에 `"` → `&quot;`, `'` → `&#39;` 추가
- **get-context.js** — `require.resolve()`로 모듈 경로 사전 검증
- **stop-handler.js** — `summary.phases` 누락 시 방어 처리 추가
- **vais.config.json** — 미사용 `skipGatesInRange` 필드 제거

### Added

- `featureNameValidation` 설정 블록 (`vais.config.json`)
- `clearConfigCache()` 함수 (`lib/paths.js`) — 테스트에서 캐시 초기화용
- `validateFeatureName()` export (`lib/status.js`)
- **MCP 서버 파라미터 제한** — `minLength`, `maxLength`, `minimum`, `maximum` 추가
- **plugin.json** — `homepage`, `bugs`, `requiredClaudeCodeVersion` 필드 추가
- **output-styles** — 병렬 실행 결과, 에러 상태 포맷 추가. 버전 표시를 `v{version}` 동적 플레이스홀더로 변경
- **vendor/README.md** — 디자인 시스템 라이선스, 용도, 크기 정보 문서화
- **README** — 설치 확인 섹션, 첫 피처 워크스루, 트러블슈팅 섹션 추가
- **tests/prompt-handler.test.js** — 체이닝/범위 패턴 매칭 테스트 11건
- **tests/status.test.js** — `validateFeatureName` 테스트 9건
- 전체 101건 테스트 통과

### Changed

- **hooks.json** — doc-tracker, prompt-handler 타임아웃 3초 → 5초
- **marketplace.json** — 버전 0.13.0 → 0.14.1
- 전체 템플릿 버전 v0.14.1로 통일

---

## [0.14.0] - 2026-03-19

### Added

- **Agent Teams 네이티브 통합** — Claude Code Agent Teams 구조 적용
  - `vais.config.json`에 `agentTeam` 설정 추가 (orchestrator, roles, routing)
  - `plugin.json`에 `agentTeam` 선언 (에이전트 디렉토리, 오케스트레이터)
  - 6개 에이전트 frontmatter에 `team`, `role`, `delegates_to` 메타데이터 추가
  - 병렬 라우팅(design, implementation)과 council 패턴을 선언적 구성으로 정의
- **MCP Tool Search — vendor 디자인 시스템 lazy loading** (`mcp/design-system-server.json`)
  - `design_search`: BM25 기반 스타일/컬러/폰트/UX 검색
  - `design_system_generate`: 디자인 토큰 MASTER.md 자동 생성
  - `design_stack_search`: 스택별 (html-tailwind, react, nextjs) UI 가이드라인 검색
  - `lazyLoad: true` — design/wireframe 단계에서만 활성화, 컨텍스트 사용량 절감
- **HTTP Webhook 공용 유틸리티** (`lib/webhook.js`)
  - `sendWebhook(event, data)` — fire-and-forget HTTP POST 전송
  - `VAIS_WEBHOOK_URL` 환경변수로 활성화 (미설정 시 무동작)
  - 전송 실패해도 워크플로우 차단 안 함
  - 4개 훅 스크립트에 연동:
    - `session-start.js` → `session_start` (세션 시작, 프로젝트/피처 정보)
    - `doc-tracker.js` → `phase_complete` (단계 완료, 피처/단계/파일)
    - `stop-handler.js` → `stop` (응답 완료, 진행률/다음 단계)
  - 웹훅 테스트 4개 추가 (서버 수신 확인, 실패 안전성 검증)
- **Memory Timestamps** — 메모리 신선도 추적
  - `memory.json` v1 → v2: `lastModified` 필드 추가, 저장 시 자동 갱신
  - `getMemoryAge()` 유틸리티: 마지막 수정 시간, 경과 분, stale 여부 반환
  - v1 메모리 자동 마이그레이션 (기존 데이터 무손실)
  - 테스트 3개 추가 (lastModified 갱신, getMemoryAge, v1 마이그레이션)
- **ESLint + EditorConfig** — 코드 품질 기반 도구
  - `.editorconfig`: indent 2 spaces, LF, UTF-8, trailing whitespace 제거
  - `.eslintrc.json`: no-eval, eqeqeq, no-var, prefer-const 등 핵심 규칙
  - vendor/, docs/ 디렉토리 제외

---

## [0.13.0] - 2026-03-18

### Changed

- **fix 액션을 manager로 통합** — `/vais fix`를 제거하고 영향 분석·수정 체이닝·검증 로직을 Manager Command 모드에 흡수
  - 기존: `/vais fix` → Manager 호출 → Tech Lead 위임 (불필요한 중간 단계)
  - 변경: `/vais manager "수정 요청"` → 직접 영향 분석 → Tech Lead 위임 (단일 진입점)
  - Manager가 수정 유형별 영향 범위 분석, 체이닝 결정, 검증까지 일괄 처리
- **agents/manager.md** — 영향 분석 테이블, 수정 체이닝 매핑, 재귀 방지, 검증 로직 추가
- **prompt-handler.js** — `/vais fix` 키워드를 manager로 라우팅
- **SKILL.md** — manager 설명에 "영향 분석 기반 수정" 추가, 트리거에서 `fix` 제거

### Removed

- `skills/vais/phases/fix.md` — fix 단독 액션 삭제
- SKILL.md 액션 목록에서 `fix [feature]` 행 삭제
- help.md 커맨드 목록에서 `/vais fix` 제거

---

## [0.12.0] - 2026-03-17

### Added

- **UI/UX Pro Max 번들** (`vendor/ui-ux-pro-max/`) — nextlevelbuilder/ui-ux-pro-max-skill (MIT) 번들 통합
  - 50+ 스타일, 161 컬러 팔레트, 57 폰트 페어링, 161 제품 유형, 99 UX 가이드라인
  - BM25 검색 엔진 (Python) + CSV 데이터셋
  - design 단계에서 `--design-system` 명령으로 디자인 토큰 자동 생성
  - `design-system/{feature}/MASTER.md` 출력 → designer 에이전트가 소비

### Changed

- **design 단계 역할 분리** — UI/UX Pro Max가 토큰 생성, designer 에이전트가 토큰 소비
- **designer 에이전트** — 토큰 소비자 역할 명확화, design-system/ 참조 규칙 추가
- **fe 단계** — `design-system/{feature}/MASTER.md` 참조 단계 추가

---

## [0.11.2] - 2026-03-17

### Changed

- **init(역설계) 템플릿 통일** — 각 단계별 `templates/*.template.md` 참조 추가, 정상 설계와 동일한 문서 구조 보장
- **플레이스홀더 통일** — 모든 phase 스킬 파일의 경로 표기를 `$1` → `{feature}`로 변경 (`vais.config.json` docPaths와 일치)
- **init feature registry 생성** — 역설계 시에도 `.vais/features/{feature}.json` 생성하도록 Step 4 추가
- **init check/review 범위 명시** — 역설계는 research~design만 생성, check/review는 별도 실행임을 명시

---

## [0.11.1] - 2026-03-17

### Added

- **`.claude/settings.json` 훅 등록** — 플러그인 미설치 환경에서도 Stop, UserPromptSubmit, PreToolUse, PostToolUse 훅이 동작하도록 프로젝트 설정 파일 추가

---

## [0.10.0] - 2026-03-15

### Added

- **Manager 에이전트** — 프로젝트 최상위 의사결정자. 전체 히스토리 기억, 피처 간 의존성 관리, Tech Lead 지시
  - `/vais manager` — Query 모드 (프로젝트 현황, 피처 히스토리, 의존성, 기술 부채 조회)
  - `/vais manager "자연어"` — Command 모드 (판단 후 Tech Lead에 위임)
  - 두 가지 모드: Query (질의 → memory 조회 → 답변), Command (실행 요청 → 판단 → Tech Lead 지시)
- **Memory 시스템** (`lib/memory.js`) — `.vais/memory.json` 영속 메모리
  - 7가지 엔트리 타입: decision, change, feedback, dependency, debt, error, milestone
  - 피처별/타입별/기간별 조회, 의존성 맵, 기술 부채 관리, 프로젝트 요약
- **doc-tracker memory 연동** — 단계 완료 시 milestone 자동 기록

### Changed

- **auto 워크플로우** — Manager → Tech Lead 경유 구조로 변경
- **fix 워크플로우** — Manager 경유 크로스-피처 영향 분석 추가 (Step 0, Step 7) *(v0.13.0에서 manager로 통합됨)*
- **SKILL.md** — manager 트리거 키워드 추가 (매니저, 현황, 히스토리, 부채, 의존성, 브리핑)
- **vais.config.json** — manager 설정 섹션 추가, team.maxTeammates 5→6
- **에이전트 계층 구조**: Manager (What & Why) → Tech Lead (How) → 전문 에이전트팀

---

## [0.9.1] - 2026-03-15

### Changed

- **README.md 전면 개선** — 중복 제거(체이닝 예시·auto 설명·병렬 매핑·설정 JSON+표), 빠른 시작 경량화, 변경 이력은 CHANGELOG 링크로 대체
- **제목 아래 버전·수정일 한 줄 표시** — `**v0.9.1** · 최종 수정 2026-03-14`
- **전체 날짜 수정** — 모든 파일의 2025 날짜를 2026-03-14로 통일

---

## [0.9.0] - 2026-03-14

### Changed

- **wireframe 스킬 통합** — 별도 `/wireframe` 스킬을 `/vais wireframe`으로 통합. 옵션(`--format`, `--device`) 및 컴포넌트 라이브러리를 wireframe 페이즈에 병합
- **fix 체이닝 방식 전환** — 직접 문서/코드 수정에서 영향 분석 후 적절한 단계 체이닝 실행으로 변경
- **check Gap 방향 판단** — Gap 발견 시 AskUserQuestion으로 구현 수정/설계 수정 선택권 부여

---

## [0.8.8] - 2026-03-14

### Fixed

- **`vais.config.json` gates 불일치** — `["plan", "design"]` → `["plan", "fe"]` (tech-lead.md와 동기화)
- **`plugin.json` hooks 경로** — `./hooks/hooks.json` → `../hooks/hooks.json` (plugin.json 기준 상대 경로)

---

## [0.8.7] - 2026-03-14

### Fixed

- **`status.js` 중복 조건문 제거** — `updatePhase()`에서 `idx + 1 < phases.length` 조건이 외부 조건과 중복
- **피처명 빈값 검증** — `initFeature()`, `saveFeatureRegistry()`에 빈 문자열/null 검증 추가
- **`loadConfig()` 캐싱** — 같은 프로세스 내 반복 JSON 파싱 방지 (성능 최적화)

---

## [0.8.6] - 2026-03-14

### Fixed

- **🔴 크리티컬: `status.js` `path` 모듈 누락** — 피처 레지스트리 함수(`saveFeatureRegistry`, `getFeatureRegistry`, `updateFeatureStatus`)가 `path.join()` 호출 시 크래시하던 버그 수정
- **`get-context.js` 다음 단계 표시 오류** — 현재 단계를 "다음"으로 잘못 표시하던 문제 수정. in-progress면 "📍 진행중", 아니면 "💡 다음"으로 표시
- **`doc-tracker.js` design-db 매핑** — `design-db` 문서 작성 시 `design` 단계로 올바르게 매핑
- **`prompt-handler.js` fix 키워드 충돌** — 일반 대화에서 "수정", "바꿔" 등으로 fix 모드 오진입 방지. `/vais fix` 명시 호출만 감지

### Changed

- **`session-start.js` 출력 형식 간소화** — `hookSpecificOutput` 중첩 구조 제거, `additionalContext`만 사용 (최신 스펙)
- **`plugin.json` 스키마 업데이트** — `agents`, `hooks` 필드 추가
- **`hooks.json`에 `Notification` 이벤트 추가** — 백그라운드 작업 완료 알림 처리

---

## [0.8.5] - 2026-03-14

### Added

- **`/vais fix` 명령어**: 영향 분석 기반 수정
  - 피처 자동 감지 → 영향 범위 분석 → 사용자 확인 → 코드·문서 일괄 수정 → 검증
  - 수정 유형별 영향 범위 매핑: UI/레이아웃, 기능, 정책, 데이터, 화면 추가/삭제
  - 정책 충돌 감지 — 기획서 정책과 충돌 시 사용자에게 알림
  - 수정 후 빌드 검증 + 문서 일관성 체크 (최대 3회 재시도)
  - prompt-handler 키워드: fix, 수정, 고쳐, 바꿔, 변경해, 이상해, 깨져, 틀어

---

## [0.8.4] - 2026-03-14

### Changed

- **단계명 간소화**: `frontend` → `fe`, `backend` → `be`
  - 커맨드: `/vais fe login`, `/vais be login`, `/vais fe+be login`
  - phases 배열, phaseNames, parallelGroups, prompt-handler 키워드 매핑 일괄 변경
  - 스킬 파일 이름: `frontend.md` → `fe.md`, `backend.md` → `be.md`
  - 에이전트 이름(`frontend-dev`, `backend-dev`)은 변경 없음
  - 기존 키워드 `frontend`, `backend` 입력 시 자동으로 `fe`, `be`로 매핑

---

## [0.8.3] - 2026-03-14

### Added

- **피처 레지스트리 시스템**: plan에서 정의된 기능 목록을 `.vais/features/{feature}.json`에 구조화 저장
  - `saveFeatureRegistry()`, `getFeatureRegistry()`, `updateFeatureStatus()` — `lib/status.js`
  - plan → ia → wireframe → design → fe → be → check → review 전 단계에서 자동 참조
  - 각 기능별 구현 상태 추적 (미구현 → 진행중 → 완료)
  - `get-context.js`에서 기능 목록 컨텍스트 자동 출력
- **모든 단계 스킬 파일에 피처 레지스트리 참조 추가**: ia, wireframe, design, fe, be, check, review

---

## [0.8.2] - 2026-03-14

### Fixed

- **Stop Handler 항상 표시**: 활성 피처가 없어도 버전 정보와 시작 안내를 표시
  - 기존: 활성 피처 없으면 푸터 미출력 → 사용자 혼란
  - 변경: 항상 `💠 v0.8.2` 버전 표시 + `💡 시작: /vais init <피처명>` 안내
- 활성 피처는 있으나 진행 요약이 없는 경우에도 기본 안내 표시

---

## [0.8.1] - 2026-03-14

### Added

- **QA 시나리오 리스트**: check 단계에서 기획서 기반 QA 시나리오 자동 생성, review 단계에서 Pass/Fail 판정
  - 핵심 기능 테스트, 엣지 케이스, UI/UX 검증 포함
  - QA 통과율 산출하여 최종 판정에 반영
- **`/vais init` 명령어**: 기존 프로젝트에 VAIS Code 적용
  - 코드베이스 분석 → research/plan/ia/wireframe/design 문서 역생성
  - 코드 수정 없이 문서만 생성하여 워크플로우 진입 준비

---

## [0.8.0] - 2026-03-14

### Changed

- **워크플로우 10단계 → 9단계로 간소화 (docs 폴더 10개 → 7개)**
  - `convention` 단계 제거 → 코딩 규칙을 plan(기획) 단계에 통합
  - `frontend` / `backend` 단계는 유지하되 docs 폴더만 제거 (코드가 산출물)
  - docs 폴더 번호 재배정: 01-research ~ 07-review
- 모든 파일에서 phase 참조, 문서 경로, 다이어그램 일괄 동기화
- 버전 v0.7.0 → v0.8.0

### Removed

- `skills/vais/phases/convention.md` (convention 단계)
- `templates/convention.template.md`
- `docPaths`에서 frontend, backend 경로 (단계 자체는 유지)

---

## [0.7.0] - 2026-03-14

### Changed

- **SKILL.md를 Skills 2.0 구조로 리팩토링** — 491줄 모놀리식 → ~50줄 슬림 라우터
  - `!`cat`` 전처리로 `$0`(액션)에 해당하는 phase 파일만 동적 로드
  - `!`node`` 전처리로 현재 워크플로우 상태 동적 주입
  - `$ARGUMENTS` (`$0`, `$1`) 네이티브 치환 활용
  - frontmatter `tools` → `allowed-tools` (Skills 2.0 스펙)
- **session-start.js 경량화** — 176줄 → 50줄 (상세 컨텍스트는 SKILL.md가 담당)
- **output-styles 정리** — Quick/Full 레벨 참조 제거, 10칸 진행률로 통일

### Added

- `skills/vais/phases/` — 14개 phase별 독립 참조 파일
- `scripts/get-context.js` — 워크플로우 상태 마크다운 출력 스크립트
- `CHANGELOG.md` — 릴리즈 노트 분리

### Removed

- Quick/Full 2레벨 시스템 관련 설명 일괄 제거

---

## [0.6.3] - 2026-03-14

### Changed

- Gap 분석 자동 반복 로직 개선 (최대 5회, 90% 기준)
- 보안 스캔을 check 단계에 통합

### Added

- 컴포넌트 어노테이션 (`data-component`, `data-props`)
- 문서 참조 투명성 (에이전트 참조 문서 기록)
- CSS 파일 자동 감지 (frontend 단계)

---

## [0.6.0] - 2026-03-14

### Added

- 체이닝 문법 (`:` 순차, `+` 병렬)
- 설계 병렬화 (UI + DB)
- 5명 에이전트 팀 (tech-lead, designer, frontend-dev, backend-dev, reviewer)
- 빌드 검증 통합 Gap 분석
- Plan-Plus 3단계 검증
- 6개 훅 시스템
- 50개 유닛 테스트

---

## [0.5.0] - 2026-03-14

### Added

- 10단계 개발 워크플로우 초기 구현
- `/vais auto` 자동 워크플로우
- 와이어프레임 생성 (ASCII/HTML)
- `.vais/status.json` 상태 관리
