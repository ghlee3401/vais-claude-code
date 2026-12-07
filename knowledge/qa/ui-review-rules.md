# 화면 코드 점검 규칙

> 화면(HTML·CSS·컴포넌트)이 바뀌었을 때 🔍 QA 가 바뀐 파일을 이 규칙으로 읽어 검사한다. 🖥️ 프론트엔드는 만들 때 미리 참고한다. 규칙은 데이터다. 프로젝트가 쓰지 않는 기술(예: 서버 렌더링이 없는데 hydration 항목)은 건너뛴다.
>
> 표기: React·Tailwind 표현과 일반 HTML·CSS 표현을 `/` 로 함께 적는다. 중요도 **[상]** 은 사용을 막는 문제, **[중]** 은 품질 문제, 표시 없음은 다듬기다.

## 결과 양식

파일별로 묶고 `파일:줄 — 문제` 한 줄씩. 고치는 법이 뻔하지 않을 때만 `→ 고치는 법` 을 붙인다. 서론 없이.

```text
## src/Button.tsx

src/Button.tsx:42 — [상] 아이콘 버튼에 aria-label 없음
src/Button.tsx:55 — [중] 움직임 줄이기 설정 미반영
src/Button.tsx:67 — [중] transition: all → 바뀌는 속성만 나열

## src/Card.tsx

✓ 통과
```

- 한 문제가 여러 줄에 걸치면 처음 드러나는 줄 하나를 대표로 적고, 나머지 줄 번호는 괄호로 붙인다: `app.js:184 — … (198, 219)`.
- 모바일 폭에서 잘림·넘침이 의심되거나 배치 CSS 가 바뀌었으면 코드만 읽지 말고 `vais.js screenshot` 으로 데스크톱·모바일을 찍어 확인한다. 캡처로 확인한 항목은 "캡처로 확인" 이라고 적는다.

검수표에는 파일별 결과를 한 줄로 요약해 올린다: `화면 코드 점검 | 이 규칙으로 3개 파일 검사 | FAIL ([상] 1, [중] 2) | 위 목록`. 실제로 읽지 않은 파일은 "미실행" 이다.

## 1. 접근성

- [상] 아이콘만 있는 버튼에 `aria-label`
- [상] 입력 칸마다 `<label>` 또는 `aria-label`
- [상] 행동은 `<button>`, 이동은 `<a>`/`<Link>`. `<div onClick>`·`<span onclick>` 금지
- [상] 누를 수 있는 요소는 키보드로도 동작한다
- [중] 이미지에 `alt` (장식이면 `alt=""`), 장식 아이콘은 `aria-hidden="true"`
- [중] 비동기 알림(토스트, 입력 검증)은 `aria-live="polite"` 영역으로
- [중] ARIA 보다 의미 있는 HTML(`<button>`, `<a>`, `<label>`, `<table>`) 먼저
- [중] 제목은 `<h1>`~`<h6>` 순서대로, 본문 바로 가기(skip link) 제공
- 제목 앵커에 `scroll-margin-top`
- [상] SVG·캔버스로 그린 그림 요소를 누르게 했으면 키보드로도 고를 수 있다: `tabindex="0"` + `role="button"` + `aria-label`, Enter·Space 로 동작
- 의미 있는 영상·음성은 자막·대본·설명, 재생 조작은 키보드로. 장식 미디어는 보조기기에서 숨김

## 2. 포커스

- [상] 누를 수 있는 요소는 포커스가 보인다: `focus-visible:ring-*` / `:focus-visible { outline: … }`
- [상] 대체 표시 없이 `outline-none` / `outline: none` 금지
- [중] `:focus` 보다 `:focus-visible` (마우스 클릭에는 테두리가 안 생기게)
- [중] 고정 머리말·바닥글·덮개가 포커스된 요소를 가리지 않는다
- 여러 부품이 한 덩어리인 조작은 `:focus-within` 으로 묶어 표시

## 3. 폼

- [상] 붙여넣기를 막지 않는다 (`onPaste` + `preventDefault` 금지)
- [상] 오류는 칸 옆에 표시하고, 제출 시 첫 오류 칸으로 포커스 이동
- [중] 맞는 `type`(`email`, `tel`, `url`, `number`)과 `inputmode`
- [중] 입력에 `autocomplete` 와 뜻 있는 `name`. 로그인과 무관한 칸은 `autocomplete="off"` 로 비밀번호 관리자 개입을 막는다
- [중] 라벨을 눌러도 칸이 선택된다 (`htmlFor`/`for` 또는 칸을 감싸기). 체크박스·라디오는 라벨과 칸 사이에 안 눌리는 틈이 없다
- [중] 제출 버튼은 요청이 시작될 때까지 켜 두고, 요청 중에는 진행 표시
- [중] 저장하지 않은 변경이 있으면 떠나기 전에 경고 (`beforeunload` 또는 라우터 가드)
- 이메일·코드·아이디 칸은 맞춤법 검사 끔 (`spellcheck="false"`)
- placeholder 는 예시 형식을 보여 주고 `…` 로 끝낸다. 라벨 대신 쓰지 않는다

## 4. 움직임

- [상] 5초 넘게 저절로 움직이는 것이 다른 내용과 함께 있으면 멈춤·정지·숨김 조작 제공
- [중] `prefers-reduced-motion` 존중 (줄인 버전 제공 또는 끔). 소리 없는 장식 반복도 이 설정에서 멈춘다
- [중] `transform`·`opacity` 만 움직인다 (화면을 다시 배치하지 않는 속성). 단, 화면 고정 요소를 품은 상자에는 `transform` 을 걸지 않는다 (11절)
- [중] `transition: all` 금지, 바뀌는 속성만 나열
- [중] 움직임 도중에 사용자가 조작하면 바로 반응한다 (중단 가능)
- 맞는 `transform-origin`. SVG 는 `<g>` 에 변형을 주고 `transform-box: fill-box; transform-origin: center`

## 5. 글자

- [중] 한글 본문·제목에 `word-break: keep-all` (단어 중간 끊김 방지). 긴 영문·URL 이 섞이는 곳은 `overflow-wrap: anywhere` 를 함께
- [중] 숫자 열·비교 숫자에 `font-variant-numeric: tabular-nums` (자릿수 폭을 맞춰 흔들리지 않게)
- `...` 대신 `…`, 불러오는 중 문구도 `…` 로 끝냄: "불러오는 중…", "저장 중…"
- 단위·단축키 사이는 줄바꿈 안 되는 공백: `10&nbsp;MB`, `⌘&nbsp;K`
- 제목에 `text-wrap: balance` 또는 `pretty` (마지막 줄에 한 단어만 남는 것 방지)
- 영어 문장이면 곧은 따옴표 `"` 대신 둥근 따옴표 `“ ”`

## 6. 내용 담기

- [상] 빈 문자열·빈 목록일 때 화면이 깨지지 않는다 (빈 화면 처리)
- [중] 글 상자가 긴 내용을 견딘다: `truncate`·`line-clamp-*`·`break-words` / `text-overflow: ellipsis`, `overflow-wrap: anywhere`
- [중] flex 자식에 `min-w-0` / `min-width: 0` (그래야 말줄임이 동작)
- [중] 사용자가 쓰는 내용은 짧은 것, 보통, 아주 긴 것을 모두 예상한다

## 7. 이미지

- [중] `<img>` 에 `width`·`height` 를 적는다 (불러온 뒤 화면이 밀리는 것 방지)
- 첫 화면 아래 이미지는 `loading="lazy"`, 첫 화면의 핵심 이미지는 `fetchpriority="high"`

## 8. 성능

- [중] 50개가 넘는 목록은 보이는 부분만 그린다 (가상 목록, `content-visibility: auto`)
- [중] 그리는 도중에 크기를 읽지 않는다 (`getBoundingClientRect`, `offsetHeight`, `offsetWidth`, `scrollTop`). DOM 읽기와 쓰기를 섞지 말고 묶어서
- [중] 입력 칸은 글자마다 무거운 일을 하지 않는다
- 외부 자원 도메인에 `<link rel="preconnect">`, 핵심 글꼴은 `<link rel="preload" as="font">` + `font-display: swap`
- 움직이는 GIF 대신 `<video autoplay muted loop playsinline>` 과 정지 이미지 대안

## 9. 이동과 상태

- [상] 지우기처럼 되돌릴 수 없는 행동은 확인 창이나 되돌리기 시간을 준다. 바로 실행하지 않는다
- [중] 링크는 `<a>`/`<Link>` (Ctrl·Cmd+클릭, 가운데 클릭으로 새 탭이 열리게)
- [중] 필터·탭·페이지·펼친 패널 상태는 URL 에 남는다 (주소로 그 상태를 다시 열 수 있게)

## 10. 터치와 조작

- [상] 끌기·밀기·집기 같은 몸짓만으로 되는 행동에는 누르기·키보드 대안
- [중] 모달·서랍·시트에 `overscroll-behavior: contain` (뒤 페이지가 같이 스크롤되지 않게)
- [중] `autofocus` 는 아껴서. 데스크톱의 주 입력 하나만, 모바일에서는 피한다
- `touch-action: manipulation` (두 번 눌러 확대 지연 방지), `-webkit-tap-highlight-color` 는 의도해서 정한다
- 끄는 동안 글자 선택을 막고, 끌리는 요소에 `inert`
- 페이지 고무줄 튕김 막기는 `@media (pointer: fine)` 안에서 `<html>` 에 `overscroll-behavior: none`. 터치 기기는 당겨서 새로고침을 위해 기본값 유지

## 11. 안전 영역과 배치

- [중] 화면 끝까지 꽉 찬 배치는 노치를 피하게 `env(safe-area-inset-*)`
- [중] 원치 않는 가로 스크롤바가 없다. 넘치는 내용을 고친다
- [상] 화면에 고정한 요소(`position: fixed`)의 조상에 `transform`·`translate`·`scale`·`filter`·`backdrop-filter`·`perspective`·`will-change: transform|filter`·`contain: paint|layout|strict|content` 가 없다. 있으면 그 요소가 화면이 아니라 그 조상에 붙어 엉뚱한 곳에 뜬다. 끝난 애니메이션을 `animation-fill-mode: forwards`·`both` 로 유지해도(마지막 값이 `transform: none` 이어도) 같다. → 페이지 전환은 `opacity` 만 쓰거나, 고정 요소를 움직이는 상자 밖(포털로 `body` 아래)에 둔다. `vais.js screenshot` 의 수치 검사가 이것을 잡는다
- [중] `position: sticky` 요소의 조상에 `overflow: hidden`·`auto` 가 끼면 그 조상 안에서만 붙는다. 의도한 스크롤 영역인지 확인한다
- 배치는 JS 로 크기를 재지 말고 flex·grid 로. 그림 엔진(다이어그램, 지도, 캔버스)처럼 크기를 재는 것이 본업인 코드는 예외이고, 8절의 "읽기·쓰기 섞지 않기"만 본다

## 12. 다크 모드·테마

- [중] 다크 테마는 `<html>` 에 `color-scheme: dark` (스크롤바·입력 칸 색이 맞게)
- `<meta name="theme-color">` 를 페이지 바탕색과 맞춘다
- 기본 `<select>` 에 `background-color`·`color` 를 직접 지정 (Windows 다크 모드 대비)

## 13. 지역·언어

- [중] 날짜·시간은 `Intl.DateTimeFormat`, 숫자·통화는 `Intl.NumberFormat`. 형식을 코드에 박지 않는다
- 언어는 IP 가 아니라 `Accept-Language` / `navigator.languages` 로 판단
- 제품명·코드·식별자는 `translate="no"` (자동 번역이 망가뜨리지 않게)

## 14. 서버 렌더링 (해당할 때만)

- [중] `value` 가 있는 입력은 `onChange` 가 있다 (아니면 `defaultValue`)
- [중] 날짜·시간 표시가 서버와 브라우저에서 달라지지 않게 막는다
- `suppressHydrationWarning` 은 정말 필요한 곳에만

## 15. 마우스 올림·상태

- [중] 버튼·링크에 마우스 올림 표시
- 상호작용 상태(올림, 누름, 포커스)는 평소보다 대비가 높아진다

## 16. 화면 속 글

`knowledge/visual-designer/design-direction.md` 7절과 같은 기준이다.

- [중] 오류 문구는 문제와 함께 고치는 법·다음 행동을 말한다
- [중] 버튼 이름은 구체적으로: "계속" 이 아니라 "API 키 저장"
- 능동형으로: "CLI 를 설치하세요" (O), "CLI 가 설치됩니다" (X). 사용자를 주어로, 시스템이 "저는" 하고 말하지 않는다
- 개수는 숫자로: "배포 8개"
- 영어 화면이면 제목·버튼은 일관된 대소문자 규칙을 쓰고, 좁은 곳에서는 "and" 대신 `&`

## 17. 바로 짚을 나쁜 패턴

아래가 보이면 결과에 올린다. 중요도는 표가 기본값이다. 실제 영향이 작으면(예: 덮개 안 이미지라 화면이 밀리지 않음) 한 단계 낮추고 이유를 한 줄 붙인다.

| 패턴 | 중요도 |
|---|---|
| `user-scalable=no` 또는 `maximum-scale=1` (확대 막기) | [상] |
| `onPaste` + `preventDefault` | [상] |
| 대체 표시 없는 `outline-none` / `outline: none` | [상] |
| 클릭 처리가 붙은 `<div>`·`<span>` | [상] |
| 라벨 없는 입력 칸, `aria-label` 없는 아이콘 버튼 | [상] |
| 몸짓으로만 되는 행동 | [상] |
| `<a>` 없이 onClick 으로 페이지 이동 | [중] |
| 고정 요소를 품은 상자의 `transform`·`filter` 애니메이션 | [상] |
| `transition: all` | [중] |
| 크기 없는 이미지 | [중] |
| 가상 목록 없이 큰 배열을 통째로 그리기 | [중] |
| 코드에 박은 날짜·숫자 형식 | [중] |
| 이유 없는 `autofocus` | [중] |
| 압축 영상으로 충분한데 쓴 움직이는 GIF | (표시 없음) |
