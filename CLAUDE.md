# VAIS Code — Claude Code 프로젝트 지침

> 이 저장소는 VAIS Code 플러그인 자체다. 사용법은 `README.md`, 변경 기록은 `CHANGELOG.md`.
>
> 상태: **5.13.0 (2026-12-24) — 전문가 팀.** 4.x 의 단계 강제 하네스(승인 Gate·ID 사슬·문서 예산·장부·Stop 잠금)는 5.0.0 에서 걷어냈고, 4.x 문서·기록은 5.1.1 에서 지웠다. 4.x 가 필요하면 태그 `v4.4.0-final`.

## 이 플러그인이 만드는 것

개발 흐름은 알지만 분야별 세부를 모르는 사용자를 돕는 **전문가 팀**. 질문에 맞는 전문가가 나와 설명하고(설명), 장단점이 갈리면 전문가끼리 협의해 합의안을 내고(회의), 계획 한 화면을 확인받은 뒤 만들고 QA 관점으로 확인한다(만들기). 다른 사람의 좋은 코드·양식은 추출하거나 역설계해서 팀의 지식으로 흡수한다(흡수).

## 설계 원칙

1. **사용자 시간을 줄이는 것이 목적.** 사용자가 일일이 확인해야 하는 장치를 늘리지 않는다. 확인은 만들기 전 한 번.
2. **문서는 요청할 때만.** 기본 기록은 `docs/vais/decisions.md` 한 줄씩.
3. **코드로 막는 것은 안전망 둘뿐** — ① 되돌릴 수 없는 명령 ② 파일 속 비밀값. 나머지는 스킬·역할 파일(데이터)로 안내한다. 새 강제 장치를 더하려면 사용자 합의가 먼저다.
4. **전문가는 보인다.** 응답에 `**⚙️ 백엔드**` 처럼 누가 말하는지 표시한다.
5. **정직.** 실행하지 않은 검사·보지 않은 화면을 만들어내지 않는다.
6. **의존성 없음.** Node 18 기본 모듈만. Python·Playwright 를 쓰지 않는다.
7. **전문가는 의견이 있다.** 목표를 먼저 읽고, 손해가 나거나 목표에 못 미칠 안이면 이유와 대안을 들어 한 번 반대한다. 의견은 새 사실·근거가 있을 때만 바꾸고, 사용자가 정하면 따른다. 문제없는 안에 억지로 반대하지 않는다.

## 구조

```
team.json                 명단 정본 (id ↔ agents/<id>.md ↔ knowledge/<id>/ 1:1, validate 가 검사)
agents/<id>.md            전문가 12명. 모두 같은 '## 응답 모양' 절을 가진다 (테스트가 검사)
knowledge/<id>/*.md       전문 지식. knowledge/SOURCES.md = 흡수 출처
skills/vais/              SKILL.md(입구·설명·저장·되돌리기) · meeting.md · build.md(기준 문서가 있으면 `기준:` 줄) · make.md(그림·플로우: 전문가가 제안 → 스킬이 만듦 → 다른 전문가가 검토) · absorb.md · layers.md(전문가·스킬·스타일을 가르는 기준)
styles/<id>/               스타일 7벌. style.md(언제·모습·금지) + <대상>.css(색·글꼴 값). 양식이 품은 값과 같아야 한다
skills/brief/             보고서·덱 + 공통 글쓰기 규칙 writing-rules.md (기술 문서·보고 전문가 도구)
skills/diagram/           다이어그램 11종 (제3자 MIT 코드 포함 — NOTICE·skills/diagram/LICENSE 유지)
skills/portfolio/         포트폴리오 덱 (rules.md 규칙·점검표, template/portfolio.html 고정 틀 — 넘김·인쇄는 brief 의 deck-stage.js 를 복사해 씀)
skills/paper/             논문 읽기 노트 (rules.md 해설 규칙·점검표, template/paper.html 고정 엔진 — AI 는 paper-data JSON 만 씀)
skills/flow/              논의용 사용자 플로우 엔진 (template/flow.html — 데이터 JSON 만 쓰고 배치·상호작용은 엔진)
hooks/hooks.json          SessionStart(session-start.js) · PreToolUse(guard.js) 두 개뿐
lib/                      guard · secrets · checkpoint · team · config · doctor · screen-capture · screen-check · deck-shots · styles · work · diagram-export · flow · paper
scripts/vais.js           도구 모음 (team · outputs · style · route · checkpoint · screenshot · deck-shots · work · diagram · flow · paper · secret-scan · doctor)
scripts/vais-validate-plugin.js · scripts/vais-statusline.js · scripts/setup-dev.sh
output-styles/vais-default.md
tests/*.test.js           guard · checkpoint · plugin · flow · run-node · screen-check · deck-shots · paper
```

## 이 저장소에서 일할 때

- 전문가를 더하거나 바꾸면 `team.json` · `agents/<id>.md` · `knowledge/<id>/` 를 함께 고친다. `npm run validate` 가 어긋남을 잡는다.
- **내용이 달라지면 `agents/`, 만드는 방법이 달라지면 `skills/`, 모습만 달라지면 `styles/` 를 고친다.** 기준은 `skills/vais/layers.md`. 스킬·양식에 색 값이나 글꼴 이름을 직접 쓰지 않는다(테스트가 검사). 그림·플로우를 누가 이끌고 누가 검토하는지는 `team.json` 의 `outputs` 가 정본이다.
- 외부 결과물 흡수는 `skills/vais/absorb.md` 절차를 따르고, 결과물에 원본의 브랜드명·출처를 남기지 않는다(라이선스가 요구하는 표시만 `NOTICE`·`LICENSE`·`knowledge/SOURCES.md`). `/references/` 는 gitignore 인박스다. 공유 문서를 두는 곳이 아니다.
- 안전망 규칙을 바꾸면 `tests/guard.test.js` 에 막을 것·물을 것·통과할 것을 함께 더한다.
- 실행 중인 플러그인은 `~/.claude/plugins/cache/vais-marketplace/vais-code/{version}` 사본이다. 이 저장소를 고쳐도 push + 플러그인 업데이트 전에는 반영되지 않는다.

## Testing

```bash
npm test            # node --test tests/*.test.js
npm run lint        # eslint scripts/ lib/ hooks/ tests/ --max-warnings=0
npm run validate    # 명단·역할·지식·스킬·훅·버전 7곳
npm run doctor      # 건강검진
```

## Version Management

버전 7곳을 함께 올린다: `package.json`, `vais.config.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`(metadata.version + plugins[0].version), `CHANGELOG.md` 최상단, `README.md` 배지. `npm run validate` 가 검사한다.

## Do NOT

- 사용자 요청 없이 커밋·push 하지 말 것 (`/vais 저장` 절차: 초안 → 사용자 동의 → 커밋)
- 강제 장치(승인 Gate·쓰기 범위·턴 종료 잠금 등)를 합의 없이 다시 들이지 말 것
