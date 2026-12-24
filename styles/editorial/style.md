---
name: editorial
label: 에디토리얼
when: 문서·보고서·README 에 넣는 그림. 회백 바탕에 주황 강조 하나
default: diagram
scheme: light
---

# 에디토리얼

## 모습

- 색 역할은 `diagram.css`. 바탕은 순백이 아닌 옅은 회백, 강조색 하나.
- 글꼴 셋: 제목·편집 코멘트는 serif(코멘트만 *italic*), 이름은 sans, 포트·명령·URL 같은 기술 내용은 mono. 네 번째 글꼴을 더하지 않는다.
- 선: 얇게 0.8(태그·끝 노드) · 기본 1 · 강조 1.2
- 모서리: 작은 태그 2~4 · 노드 6 · 컨테이너 8. 10을 넘기지 않는다.
- 그림자 없음. 테두리로 구분한다. 배경 무늬 없음, 그림을 감싸는 상자 없음.

## 노드 처리

| 종류 | 채움 | 선 |
|---|---|---|
| Focal (1~2) | `accent-tint` | `accent` |
| Backend/API/Step | `node` | `ink` |
| Store | `ink @ 0.05` | `muted` |
| External | `ink @ 0.03` | `ink @ 0.30` |
| Input/User | `muted @ 0.10` | `soft` |
| Optional/Async | `ink @ 0.02` | `ink @ 0.20`, 점선 `4,3` |
| Security/Boundary | `accent @ 0.05` | `accent @ 0.50`, 점선 `4,4` |

## 금지

- 강조색을 두 가지로 늘리지 않는다. 색이 더 필요하면 `muted` 의 농도로 푼다.
- 시안·보라 빛 번짐, 그라디언트.
