# 스키마 설계 가이드

> 출처: VAIS 기본 지식 (자체 작성) · 2026-12-01

표(테이블)를 설계·변경할 때 보는 실무 가이드. PostgreSQL 기준이며 다른 DB 도 원칙은 같다.

## 1. 정규화를 쉬운 말로

정규화 = **한 가지 사실은 한 곳에만 적는다.** 그래야 고칠 때 한 곳만 고치면 된다.

| 나쁜 예 | 문제 | 고친 모양 |
|---|---|---|
| `orders` 에 `customer_name`, `customer_phone` 을 매번 복사 | 전화번호가 바뀌면 주문마다 고쳐야 함 | `orders.customer_id` → `customers` 표 |
| `products.tags = "신상,세일,여름"` | "세일" 상품 찾기가 느리고 오타가 섞임 | `tags` 표 + `product_tags` 연결 표 |
| `users.phone1`, `phone2`, `phone3` | 네 번째가 필요하면 컬럼 추가 | `user_phones` 표 (사람 1 : 번호 N) |

예외(일부러 복사하는 경우):

- **그 시점의 값을 보존해야 할 때**: 주문 당시 가격·주소는 `order_items.unit_price` 에 복사한다. 상품 가격이 바뀌어도 과거 주문은 그대로여야 하므로.
- **측정된 성능 문제**가 있을 때만 집계값 캐시(예: `posts.comment_count`). 이유를 주석·문서에 적는다.

관계 세 가지:

| 관계 | 뜻 | 구현 |
|---|---|---|
| 1:1 | 사람 하나에 프로필 하나 | 같은 표에 두거나, `profiles.user_id` UNIQUE |
| 1:N | 사람 하나에 주문 여러 개 | 자식 표에 외래 키 `orders.user_id` |
| N:M | 학생 여러 명 ↔ 수업 여러 개 | 연결 표 `enrollments(student_id, course_id)` |

## 2. 이름 규칙

| 대상 | 규칙 | 예 |
|---|---|---|
| 표 | 복수 snake_case | `users`, `order_items` |
| 컬럼 | 단수 snake_case | `email`, `created_at` |
| 기본 키 | `id` | `id uuid primary key` |
| 외래 키 | `{대상 단수}_id` | `user_id`, `org_id` |
| 불리언 | `is_`/`has_` | `is_active`, `has_paid` |
| 시각 | `_at` (timestamptz) | `paid_at`, `deleted_at` |
| 날짜 | `_on` 또는 `_date` | `birth_date` |
| 연결 표 | 두 표 이름 또는 뜻 있는 이름 | `memberships`, `product_tags` |
| 인덱스 | `{표}_{컬럼}_idx` | `orders_user_id_idx` |

- 예약어(`user`, `order`, `group`)를 표 이름으로 쓰지 않는다.
- 기존 프로젝트 규칙이 다르면 기존 규칙을 따른다. 섞지 않는다.

## 3. 자주 쓰는 표 패턴

### 사용자 · 조직 · 소속 (B2B 기본형)

| 표 | 한 줄의 뜻 | 핵심 컬럼 |
|---|---|---|
| `users` | 로그인하는 사람 한 명 | `id`, `email`(UNIQUE, 소문자 저장), `name` |
| `orgs` | 회사·팀 하나 | `id`, `name`, `slug`(UNIQUE), `plan` |
| `memberships` | 어떤 사람이 어떤 조직에 어떤 역할로 속함 | `user_id`, `org_id`, `role`, UNIQUE(`user_id`,`org_id`) |
| `invitations` | 아직 수락 안 된 초대 | `org_id`, `email`, `role`, `token_hash`, `expires_at` |

- 조직에 속한 모든 데이터 표에 `org_id` 를 넣고, 모든 쿼리에 `org_id` 조건을 건다.
- 혼자 쓰는 서비스로 시작해도 나중에 팀 기능이 생길 가능성이 크면 처음부터 이 모양이 싸다.

### 상태가 있는 것 (주문·예약)

- `status` 는 정해진 값만(`CHECK (status in ('pending','paid','cancelled'))` 또는 enum).
- 상태가 바뀐 시각을 컬럼으로(`paid_at`, `cancelled_at`) 또는 이력 표 `order_events`.

## 4. 공통 컬럼

| 컬럼 | 용도 | 기본 |
|---|---|---|
| `id` | 기본 키 | `uuid` (v7 권장) |
| `created_at` | 만든 시각 | `timestamptz not null default now()` |
| `updated_at` | 마지막 수정 | 트리거 또는 ORM 이 갱신 |
| `created_by` / `updated_by` | 누가 (감사가 필요한 표만) | `uuid references users(id)` |
| `deleted_at` | 소프트 삭제 | `timestamptz null` |

## 5. 소프트 삭제

`deleted_at` 에 시각을 넣어 "지운 것처럼" 숨기는 방식.

| 장점 | 단점 |
|---|---|
| 실수 복구, 감사 추적 | 모든 쿼리에 `deleted_at is null` 조건 필요 |
| 연결된 데이터가 안 깨짐 | UNIQUE 충돌 → 부분 인덱스로 해결 |

- UNIQUE 는 부분 인덱스로: `create unique index on users(email) where deleted_at is null;`
- 개인정보 삭제 요청(탈퇴)은 소프트 삭제로 끝내지 않는다 → 실제 삭제 또는 익명화.
- 로그·이벤트처럼 지울 일이 없는 표에는 넣지 않는다.

## 6. 인덱스 규칙

- [ ] 기본 키와 UNIQUE 에는 자동으로 인덱스가 있다 — 중복으로 만들지 않는다
- [ ] PostgreSQL 은 외래 키에 인덱스를 자동으로 안 만든다 → 조인·삭제에 쓰이는 외래 키에 만든다
- [ ] 자주 쓰는 WHERE + ORDER BY 조합은 복합 인덱스: `(org_id, created_at desc)` — 같음(=) 조건 컬럼을 앞에
- [ ] 값 종류가 적은 컬럼(불리언, 상태 3개) 단독 인덱스는 대개 쓸모없다 → 부분 인덱스 검토
- [ ] `lower(email)` 로 찾으면 표현식 인덱스 또는 처음부터 소문자 저장
- [ ] `LIKE '%단어%'` 검색은 일반 인덱스가 안 먹는다 → `pg_trgm` 또는 전문 검색
- [ ] 인덱스는 쓰기를 느리게 한다 — 쓰는 쿼리가 있을 때만
- [ ] 확인은 `EXPLAIN ANALYZE` 로: `Seq Scan` 이 큰 표에서 보이면 후보

## 7. 마이그레이션 안전 체크리스트

실행 전:

- [ ] 마이그레이션 파일을 만들어 SQL 을 사용자에게 보였다
- [ ] 되돌리기(down) SQL 또는 절차가 있다
- [ ] 로컬·스테이징에서 up → down → up 을 실제로 돌려 봤다
- [ ] 운영 데이터 크기를 확인했다(큰 표는 잠금 시간 주의)
- [ ] 백업 또는 시점 복구(PITR)가 켜져 있는지 확인했다
- [ ] 앱 코드 배포와 순서를 정했다

위험도 표:

| 변경 | 위험 | 안전한 방법 |
|---|---|---|
| nullable 컬럼 추가 | 낮음 | 그대로 |
| NOT NULL + 기본값 컬럼 추가 | 낮음(PG 11+) | 그대로 |
| 기존 컬럼에 NOT NULL | 중간 | 값 채우기 → `CHECK ... NOT VALID` → `VALIDATE` → NOT NULL |
| 큰 표에 인덱스 추가 | 중간(쓰기 잠금) | `CREATE INDEX CONCURRENTLY` |
| 컬럼 이름 변경 | 높음(앱 깨짐) | 새 컬럼 추가 → 둘 다 쓰기 → 읽기 전환 → 옛 컬럼 삭제 |
| 컬럼 타입 변경 | 높음(표 재작성) | 새 컬럼 방식으로 |
| 컬럼·표 삭제 | 매우 높음(되돌릴 수 없음) | 코드에서 먼저 안 쓰게 배포 → 며칠 뒤 사용자 확인 후 삭제 |
| 대량 UPDATE·DELETE | 높음 | 배치로 나눠서, WHERE 조건과 건수를 먼저 SELECT 로 확인 |

- `DROP`·`TRUNCATE`·조건 없는 `DELETE`/`UPDATE` 는 사용자의 명시적 확인 없이 실행하지 않는다.
- 운영 DB 에 손으로 SQL 을 치지 않는다. 마이그레이션 파일 → 검토 → 배포 파이프라인으로.
