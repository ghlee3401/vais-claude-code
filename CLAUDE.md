# VAIS Code — Claude Code 프로젝트 지침

> 이 저장소는 VAIS Code 플러그인 자체다. 사용법은 `README.md`, 변경 기록은 `CHANGELOG.md`.
>
> 상태: **5.0.0 (2026-12-01) — 전문가 팀으로 전면 개편.** 4.x 의 단계 강제 하네스(승인 Gate·ID 사슬·문서 예산·장부·Stop 잠금)를 걷어냈다. 기록은 `docs/archive/v4/`, 롤백 태그 `v4.4.0-final`.

## 이 플러그인이 만드는 것

개발 흐름은 알지만 분야별 세부를 모르는 사용자를 돕는 **전문가 팀**. 질문에 맞는 전문가가 나와 설명하고(설명), 장단점이 갈리면 전문가끼리 협의해 합의안을 내고(회의), 계획 한 화면을 확인받은 뒤 만들고 QA 관점으로 확인한다(만들기). 다른 사람의 좋은 코드·양식은 추출하거나 역설계해서 팀의 지식으로 흡수한다(흡수).

## 설계 원칙

1. **사용자 시간을 줄이는 것이 목적.** 사용자가 일일이 확인해야 하는 장치를 늘리지 않는다. 확인은 만들기 전 한 번.
2. **문서는 요청할 때만.** 기본 기록은 `docs/vais/decisions.md` 한 줄씩.
3. **코드로 막는 것은 안전망 둘뿐** — ① 되돌릴 수 없는 명령 ② 파일 속 비밀값. 나머지는 스킬·역할 파일(데이터)로 안내한다. 새 강제 장치를 더하려면 사용자 합의가 먼저다.
4. **전문가는 보인다.** 응답에 `**⚙️ 백엔드**` 처럼 누가 말하는지 표시한다.
5. **정직.** 실행하지 않은 검사·보지 않은 화면을 만들어내지 않는다.
6. **의존성 없음.** Node 18 기본 모듈만. Python·Playwright 를 쓰지 않는다.

## 구조

```
team.json                 명단 정본 (id ↔ agents/<id>.md ↔ knowledge/<id>/ 1:1, validate 가 검사)
agents/<id>.md            전문가 12명. 모두 같은 '## 응답 모양' 절을 가진다 (테스트가 검사)
knowledge/<id>/*.md       전문 지식. knowledge/SOURCES.md = 흡수 출처
skills/vais/              SKILL.md(입구·설명·저장·되돌리기) · meeting.md · build.md · absorb.md
skills/brief/             인디고 양식 보고서·덱 (기술 문서·보고 전문가 도구)
skills/diagram/           다이어그램 11종 (diagram-design MIT 스냅샷)
hooks/hooks.json          SessionStart(session-start.js) · PreToolUse(guard.js) 두 개뿐
lib/                      guard · secrets · checkpoint · team · config · doctor · screen-capture · diagram-export
scripts/vais.js           도구 모음 (team · route · checkpoint · screenshot · diagram · secret-scan · doctor)
scripts/vais-validate-plugin.js · scripts/vais-statusline.js · scripts/setup-dev.sh
output-styles/vais-default.md
tests/*.test.js           guard · checkpoint · plugin
docs/archive/v4/          4.x 기록 (읽기 전용 보관)
```

## 이 저장소에서 일할 때

- 전문가를 더하거나 바꾸면 `team.json` · `agents/<id>.md` · `knowledge/<id>/` · `package.json > claude-plugin.agents` 를 함께 고친다. `npm run validate` 가 어긋남을 잡는다.
- 외부 결과물 흡수는 `skills/vais/absorb.md` 절차를 따르고, `knowledge/SOURCES.md` 에 출처를 남긴다. `/references/` 는 gitignore 인박스다. 공유 문서를 두는 곳이 아니다.
- 안전망 규칙을 바꾸면 `tests/guard.test.js` 에 막을 것·물을 것·통과할 것을 함께 더한다.
- 실행 중인 플러그인은 `~/.claude/plugins/cache/vais-marketplace/vais-code/{version}` 사본이다. 이 저장소를 고쳐도 push + 플러그인 업데이트 전에는 반영되지 않는다.
- `vais.config.json > workflowV2.mode = disabled` 는 4.x 설치본이 잠기지 않게 두는 호환 키다. 5.0 으로 업데이트한 뒤 지운다.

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
- `docs/archive/` 를 고치지 말 것
- 강제 장치(승인 Gate·쓰기 범위·턴 종료 잠금 등)를 합의 없이 다시 들이지 말 것
