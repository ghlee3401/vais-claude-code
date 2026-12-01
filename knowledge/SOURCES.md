# 흡수 출처 기록

VAIS 에 들어온 외부 코드·양식·지식의 출처. `/vais 흡수` 가 한 줄씩 추가한다 (절차: `skills/vais/absorb.md`).

| 날짜 | 이름 | 출처 | 라이선스 | 방식 | 넣은 곳 |
|---|---|---|---|---|---|
| 2026-09-17 | diagram-design | cathrynlavery/diagram-design @9874ad7 (`skills/diagram/LICENSE`) | MIT | 추출 (Python·Playwright 도구 제외, Chrome 캡처로 대체) | `skills/diagram/`, `lib/diagram-export.js` |
| 2026-07-31 | 인디고 보고서·덱 양식 | 사내 인디고 보고 양식 | 사내 | 역설계 (양식 고정, 내용 자유) | `skills/brief/` |
| 2026-12-01 | tech-report 디자인 | 사내 기술 보고서 `tech-report.html` (2026-07-31) | 사내 (사용자 확인) | 추출(CSS·차트·체크리스트 상자) + 역설계(차트·상자 사용 규칙) | `skills/brief/template/report.html` 블루 테마, `skills/brief/report.md`, `skills/brief/writing-rules.md` |
| 2026-12-01 | 서비스 사용자 플로우 | 사내 기획 문서 `03_서비스_사용자플로우.html` (2026-11) | 사내 (사용자 확인) | 추출(상호작용: 갈래 밝히기·말풍선·기본 경로·변경점·확대) + 역설계(표기 규칙·노드·선 종류) → 데이터 기반 엔진으로 새로 씀. 내용·화면 캡처는 가져오지 않음 | `skills/flow/`, `lib/flow.js` |
| 2026-12-01 | 전문가 12명 기본 지식 | VAIS 자체 작성 | — | 작성 | `agents/*.md`, `knowledge/<id>/` |
