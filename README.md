<p align="center">
  <img src="https://img.shields.io/badge/version-5.13.0-blue?style=flat-square" alt="version" />
  <img src="https://img.shields.io/badge/Claude_Code-plugin-7C3AED?style=flat-square" alt="Claude Code Plugin" />
  <img src="https://img.shields.io/badge/license-MIT-brightgreen?style=flat-square" alt="license" />
</p>

<h1 align="center">VAIS Code</h1>

<p align="center">
  <strong>개발을 돕는 전문가 팀 — Claude Code 플러그인</strong><br/>
  개발 흐름은 아는데 분야별 세부를 모를 때, 그 분야 전문가가 나와서 설명하고 회의하고 만든다.
</p>

---

## 팀

| | 전문가 | 맡는 일 |
|---|---|---|
| 🧭 | 테크 리드 | 기술 선택·전체 구조·작업 순서. 회의 사회자 |
| 📋 | 서비스 기획 | 무엇을 왜 만드나, 범위·우선순위·완료 기준 |
| 🗺️ | 화면 설계 | 화면 목록·흐름·와이어프레임 |
| 🎨 | 디자인 | 색·글꼴·간격·컴포넌트, 디자인 시스템 |
| 🖥️ | 프론트엔드 | 화면 구현, 브라우저에서 확인 |
| ⚙️ | 백엔드 | API·인증·비즈니스 로직 |
| 🗄️ | 데이터·DB | 스키마·마이그레이션·쿼리·지표 |
| ☁️ | 인프라·배포 | 호스팅·CI/CD·환경 변수·비용 |
| 🔍 | QA·테스트 | 실제로 돌려 보고 검수표로 확인 |
| 🛡️ | 보안 | 로그인·개인정보·결제·업로드 위험 |
| 🤖 | AI·LLM | 챗봇·RAG·에이전트·모델 선택 |
| 📝 | 기술 문서·보고 | 문서·임원 보고(brief)·다이어그램 |

전문가가 무엇을 왜 만들지 정하고, 스킬이 만드는 법을, 스타일(`styles/`)이 모습을 맡는다. 이미 만든 파일도 `vais.js style apply <파일> --style <id>` 로 모습만 바꿀 수 있다.

명단 정본은 `team.json`, 각자의 성격·판단 기준은 `agents/<id>.md`, 전문 지식은 `knowledge/<id>/`.

## 쓰는 법

| 이렇게 말하면 | 이렇게 된다 |
|---|---|
| `/vais 로그인은 어떻게 만들어?` | 맞는 전문가 1~3명이 각자 설명하고 테크 리드가 정리 |
| `/vais 회의: DB 뭐 쓸까` | 전문가들이 독립 의견 → 충돌 지점만 2라운드 → **합의안 · 남은 이견 · 정하실 것** |
| `/vais 만들어: 회원가입 화면` | **계획 한 화면**(고를 것은 그림으로 함께) → "응" 한 번 → 체크포인트 → 구현 → QA 확인(테스트·화면 캡처) |
| `/vais 흡수 references/좋은-스킬` | 코드가 있으면 추출, 결과물만 있으면 역설계. 전문가·스킬·스타일 중 어디에 넣을지 나눠 보이고 편입 |
| `/vais 저장` | 커밋 메시지 초안 + 비밀값 검사 → 동의하면 커밋 |
| `/vais 되돌리기` | 체크포인트 목록에서 골라 작업 폴더를 그 상태로 |
| `/vais 팀` · `/vais 결정` · `/vais 점검` | 명단 · 결정 기록 · 건강검진 |
| `/vais 보고서 <주제>` · `/vais 슬라이드 <주제>` · `/vais 그림 <요청>` | 임원 보고서 · 발표 슬라이드 · 다이어그램 |
| `/vais 기획서 <PDF>` | 받은 화면설계서를 **기준 문서** 한 파일로 정리 — 화면 목록 · 원문 문구 · 미정의 · 확인할 것(꼭 확인 7건 이하). 그 뒤 `만들어: … (기준 docs/specs/○○.md)` 라고 하면 그대로 만들고 QA 가 기준 문서와 맞댄다 |
| `/vais 포트폴리오 <자료>` | 프로젝트와 작업물을 보여 주는 포트폴리오 덱 — 고정 틀, 주장·결과 헤드라인, 출처 붙은 숫자, AI 냄새 점검표로 스스로 비평 |
| `/vais 논문 <PDF>` | 논문 읽기 노트 — 영어 원문 옆에 한국어 해설, 배경·문제·방법·기여 4칸 요약, 형광펜을 누르면 자세한 설명. 인용·숫자·요약 근거를 검사해 매번 같은 품질 |
| `/vais 플로우 <주제>` | 기획 회의용 사용자 플로우 — 📋 서비스 기획이 의도를 읽어 제안하고, 🗺️ 화면 설계가 검토한다. 갈래를 누르면 길이 밝아지고, 상자를 누르면 설명·실제 화면, 기본 경로·변경점·확인 필요 |

키워드는 한글이 기본이고, 영어 별칭(`commit`·`undo`·`brief`·`diagram`·`doctor` 등)도 같은 절차로 간다. 전체 표는 `skills/vais/SKILL.md`.

AI 는 글자가 아니라 **문장 뜻**으로 판단한다(`/vais 저장 기능은 어떻게 만들어?` 는 설명). 애매하면 파일을 건드리지 않는 설명으로 가고, 파일을 바꾸는 일은 실행 전에 먼저 보여준다(예외: 받은 기획서 정리, 내용이 다 정해진 그림은 새 파일 하나만 바로 쓴다). 확실하게 하려면 **키워드를 맨 앞에** 둔다. `/vais` 없이 개발 질문을 해도 팀 방식으로 답한다.

## 원칙

- **문서는 요청할 때만.** 기본으로 남는 것은 중요한 결정 한 줄(`docs/vais/decisions.md`)뿐이다.
- **확인은 만들기 전 한 번.** 승인 단계·ID·문서 분량 검사는 없다. 예외는 운영 서버 반영 전 전후 화면 확인 하나.
- **의견이 있고, 쉽게 바꾸지 않는다.** 손해가 나거나 목표에 못 미칠 안이면 전문가가 이유와 대안을 먼저 말한다. 의견은 새 사실이나 근거가 있을 때만 바꾼다. 문제가 없으면 맞다고 하고, 사용자가 정하면 따른다.
- **질문보다 넓게 본다.** 이루려는 목표를 먼저 읽고, 묻지 않았지만 결론이 달라지는 것을 알려 준다.
- **정직.** 실행하지 않은 검사, 보지 않은 화면을 만들어내지 않는다. "미실행"·"확인 필요" 는 정상적인 답이다.
- **쉬운 말.** 전문 용어는 처음 나올 때 풀이한다.

## 코드로 막는 것은 두 가지뿐 (안전망)

| | 무엇 | 어떻게 |
|---|---|---|
| ① | 되돌릴 수 없는 명령 | `rm -rf /`·강제 push·`--no-verify`·디스크 포맷은 **막음**. `rm -rf <폴더>`·push·`git reset --hard`·DB 초기화·`sudo` 는 **사용자에게 물음** |
| ② | 파일 속 비밀값 | API 키·토큰·비밀번호가 코드에 들어가면 **막음**. `.env` 파일은 허용 |

정규식으로 보는 안전망이라 일부러 숨긴 명령까지 잡지는 못한다. 끄기: 프로젝트 `vais.config.json > guard.enabled = false` 또는 환경변수 `VAIS_GUARD_OFF=1`.

## 체크포인트

만들기 직전에 작업 폴더 전체(새 파일 포함, `.gitignore` 제외)를 git 객체로 찍어 `refs/vais/checkpoints/` 에 둔다. 브랜치·커밋 기록·staging 은 건드리지 않는다. 되돌리기도 직전 상태를 먼저 찍어 두므로 되돌리기를 되돌릴 수 있다. 최근 50개를 보관한다.

## 흡수

다른 사람이 만든 좋은 코드·양식을 가져와 팀의 지식으로 만든다 (`skills/vais/absorb.md`).

1. 원본을 `references/<이름>/` 에 둔다 (gitignore 인박스)
2. **살펴보기**: 무엇인지, 라이선스, 좋은 점·버릴 점
3. **어디에**: 전문가 지식 / 새 스킬 / 새 전문가 / 도구 코드
4. **추출**(코드 있음) 또는 **역설계**(결과물만: 구조·규칙 뽑기 → 재현 지시문 → 재현 시험으로 원본과 비교)
5. 결과물에는 원본의 브랜드명·출처를 남기지 않는다. 라이선스가 요구하는 표시만 `NOTICE`·`LICENSE` 에

## 도구

```bash
node scripts/vais.js team                      # 명단
node scripts/vais.js outputs                   # 결과물마다 이끄는 전문가·스킬·검토 전문가
node scripts/vais.js route "<질문>"             # 전문가 후보 (힌트)
node scripts/vais.js checkpoint save "<이름>"   # list · restore <id|latest> · diff <id|latest>
node scripts/vais.js screenshot <url|파일> --out <폴더>   # 데스크톱·모바일 PNG + 고정 요소·가로 넘침 수치 검사 (로컬 Chrome)
node scripts/vais.js work show                         # 진행 중인 만들기 작업 메모 (save · done)
node scripts/vais.js diagram export --file <html> --svg --png
node scripts/vais.js deck-shots <덱.html> --out <폴더>   # 슬라이드·포트폴리오 덱을 쪽마다 PNG
node scripts/vais.js flow check <html>          # 플로우 형식·배치 검사 · flow embed <html> = 화면 넣은 공유용 파일
node scripts/vais.js paper check <html> --pdf <pdf>   # 논문 노트 검사(인용·숫자·근거·원문 대조) · paper text <pdf> = 글자 뽑기
node scripts/vais.js secret-scan               # 저장소 전체 비밀값 검사
node scripts/vais.js doctor                    # 건강검진
```

## 설치

```bash
claude plugin marketplace add https://github.com/ghlee3401/vais-claude-code
claude plugin install vais-code@vais-marketplace
```

훅은 Node 18 이상이 필요하다. 논문 노트의 원문 대조는 `pdftotext`(poppler-utils)가 있을 때만 한다(없어도 동작). 훅 실행기는 `VAIS_NODE`(직접 지정) → PATH → nvm·fnm 최신 버전 → 흔한 설치 위치 순으로 찾고, 못 찾으면 세션 시작에 "안전망 꺼짐" 경고만 낸다. `/vais 점검` 이 찾았는지 알려 준다.

상태 줄(선택): `settings.json > statusLine = { "type": "command", "command": "node <플러그인 경로>/scripts/vais-statusline.js" }` → `VAIS · 안전망 켜짐 · 저장점 3 · 변경 2`

## 구조

```
team.json                 전문가 명단 정본
agents/<id>.md            전문가 12명 (성격·판단 기준·기본값·응답 모양)
knowledge/<id>/*.md       전문 지식 · knowledge/SOURCES.md 라이선스상 필요한 외부 출처
skills/vais/              SKILL.md(입구) · meeting.md · build.md · make.md · absorb.md
skills/brief/ · skills/diagram/ · skills/flow/ · skills/portfolio/ · skills/paper/   보고서 · 다이어그램 · 논의용 사용자 플로우 · 포트폴리오 · 논문 노트
hooks/                    run-node.sh(실행기) · session-start.js(팀 소개) · guard.js(안전망)
lib/                      guard · secrets · checkpoint · team · config · doctor · screen-capture · screen-check · deck-shots · work · diagram-export · flow
scripts/vais.js           도구 모음
```

## 개발

```bash
npm test          # 안전망·체크포인트·플러그인 구조·플로우·캡처 검사·덱 캡처·논문 노트
npm run lint
npm run validate  # 명단·역할·지식·스킬·훅·버전 7곳
```

## 라이선스

MIT. 포함된 제3자 코드의 라이선스는 `NOTICE` 참조.
