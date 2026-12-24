---
name: indigo
label: 인디고
when: 임원·대외 보고, 짧은 과제 보고, 발표 슬라이드
default: report, deck
---

# 인디고

## 모습

- 흰 바탕에 남보라(`primary`) 강조. 좋은 결과는 민트, 핵심·위험은 핑크, 미정은 앰버. 이 밖의 색을 만들지 않는다.
- 글꼴은 Pretendard 하나.
- 강조는 연한 면(`-bg`) + 진한 글자(`-ink`) 또는 색 테두리로 한다. 짙은 단색으로 채우지 않는다.
- 그림자 없음. 1px 테두리. 인쇄에서 지저분해지지 않게.

## 그라디언트를 쓰는 곳

- 보고서: `--grad` 채움은 파이프라인의 최종 산출 노드 하나뿐.
- 슬라이드: 표지 제목, 간지 큰 숫자, Q&A 글자에만(글자 clip). `linear-gradient(90deg, var(--primary) 0%, var(--purple-bright) 52%, var(--pink) 99%)`
