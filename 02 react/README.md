# React Sample

다른 프로젝트에서 참고하기 위한 기본 구조 / 공통 로직 샘플 프로젝트.

- Vite + React 19 (JavaScript)
- react-router-dom (data router)
- 경로 alias: `@/` → `src/`

## 실행

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 운영 빌드 (.env + .env.prod)
npm run build:dev  # 개발 서버 배포용 빌드 (.env + .env.dev)
npm run lint
```

### 환경변수

| 파일 | 사용 |
| --- | --- |
| `.env` | 공통. 항상 읽음 |
| `.env.dev` | `npm run dev`, `npm run build:dev` |
| `.env.prod` | `npm run build` |

- 같은 변수가 있으면 `.env.dev` / `.env.prod` 가 `.env` 를 덮어쓴다. `VITE_` 로 시작하는 값만 화면에서 읽을 수 있다.
- 파일은 `--mode` 로 고르므로 `npx vite` 처럼 직접 실행하면 `.env` 만 적용된다. 위의 npm 명령을 사용한다.
- 값은 빌드 결과물에 그대로 들어가므로 비밀번호, 비밀키는 넣지 않는다. env 를 바꾸면 다시 빌드한다.

## 구조

```
src/
├── main.jsx                  # 진입점
├── app/                      # 앱 설정
│   ├── App.jsx
│   ├── init/                 # 앱 시작 시 1회 등록 (공통코드 → shared 연결)
│   ├── layout/               # MainLayout(헤더+메뉴), PopupLayout(팝업 전용)
│   ├── providers/            # 전역 Provider (TanStack Query)
│   ├── router/               # 라우트 정의
│   └── styles/               # 전역 스타일
├── pages/                    # 화면 단위 폴더 (ui/, 필요하면 model/)
│   ├── home/
│   ├── popup-demo/           # Window Popup 예제
│   ├── common-code-demo/     # 공통코드 예제
│   ├── order-list/           # 주문 조회 예제 (model: 스키마 / 파라미터 변환 / 컬럼)
│   ├── user-search-popup/    # window.open 으로 열리는 팝업
│   ├── customer-search-popup/
│   └── not-found/
├── domains/                  # 업무 도메인별 폴더 (api/, model/, ui/ 중 필요한 것만)
│   ├── common-code/          # 공통코드 API, 스토어, CodeSelect / CodeLabel
│   ├── customer/             # 거래처 API, 쿼리, 검색 팝업 계약
│   ├── order/                # 주문 API, 쿼리
│   └── user/                 # 사용자 검색 팝업 계약
├── shared/                   # 도메인을 모르는 공통 모듈
│   ├── api/                  # http 클라이언트, queryClient
│   ├── config/               # (비어 있음)
│   ├── lib/
│   │   ├── code-source/      # 코드 조회 인터페이스 (구현은 common-code 도메인)
│   │   ├── format/           # 표시 포맷
│   │   └── popup/            # window popup 유틸
│   └── ui/
│       ├── data-grid/        # AG Grid 래퍼, 컬럼 정의
│       ├── pagination/
│       └── search-form/      # 검색 폼 (필드, 검증, 파라미터 변환, 훅)
└── mocks/                    # 더미 API / 더미 데이터
```

- 각 폴더는 `index.js` 로 공개한 것만 밖에서 import 한다 (`pages/*`, `domains/*`, `shared` 의 모듈 폴더).
- 의존 방향: `app → pages → domains → shared`. `shared` 는 도메인을 import 하지 않는다.
- `mocks` 는 `domains/{d}/api` 에서 `USE_MOCK` 일 때 사용한다.

## 상태관리 (zustand + TanStack Query)

### 역할 분담
| 구분 | 담당 | 예 | 위치 |
| --- | --- | --- | --- |
| 앱 전체가 공유하는 기준 데이터 / 클라이언트 상태 | **zustand** | 공통코드 | `domains/{d}/model/{d}Store.js` |
| 검색조건으로 조회하는 목록 등 조회 결과 | **TanStack Query** | 주문 그리드 조회, 거래처 검색 팝업 | `domains/{d}/model/{d}Queries.js` |

```
src/
├── app/providers/AppProviders.jsx         # QueryClientProvider + ReactQueryDevtools(개발 모드만)
├── shared/api/
│   ├── http.js                            # fetch 래퍼, ApiError
│   └── queryClient.js                     # QueryClient 기본 옵션
├── domains/
│   ├── common-code/
│   │   ├── api/commonCodeApi.js           # API 함수. USE_MOCK 이면 mocks 로 분기
│   │   ├── model/commonCodeStore.js       # zustand 스토어 + React 밖 헬퍼(getCodeName ...)
│   │   ├── model/useCommonCodes.js        # 컴포넌트용 훅
│   │   └── ui/CodeSelect.jsx, CodeLabel.jsx
│   ├── order/model/orderQueries.js        # orderKeys, orderQueries (queryOptions)
│   └── customer/model/customerQueries.js
├── shared/ui/search-form/useGridSearch.js # 그리드 조회 훅 (TanStack Query 기반)
└── mocks/                                 # 더미 API (지연, 실패 시뮬레이션, 호출 로그)
```

**zustand**
- 스토어는 도메인 `model/` 에 두고, 하나의 `create()` 에 state 와 actions 를 같이 둔다.
- 컴포넌트는 **selector 로 필요한 값만 구독**한다. 여러 값을 꺼낼 때는 `useShallow`.
- React 밖(유틸, 그리드 formatter)에서는 `useXxxStore.getState()` 기반 헬퍼를 사용한다.
- 미들웨어: `devtools`(개발 모드에서만, Redux DevTools 확장), 필요하면 `persist`.

**TanStack Query**
- 쿼리 키와 조회 함수는 도메인의 `{d}Queries.js` 에 `queryOptions` 로 정의하고, 화면은 그걸 가져다 쓴다. 키를 화면에서 직접 만들지 않는다.
  ```js
  export const orderKeys = { all: ['order'], search: (p) => [...orderKeys.all, 'search', p] }
  export const orderQueries = { search: (p) => queryOptions({ queryKey: orderKeys.search(p), queryFn: () => orderApi.search(p) }) }
  ```
- 그리드 조회는 `useGridSearch(orderQueries.search)`. 조회 버튼은 항상 새로 조회, 페이지 왕복은 30초 캐시를 사용한다.
- 저장/삭제 후 목록 갱신: `queryClient.invalidateQueries({ queryKey: orderKeys.all })`
- 기본 옵션(`shared/api/queryClient.js`): `staleTime` 30초, **창 focus 시 재조회 끔**(팝업을 열고 닫을 때마다 재조회되는 것 방지), 4xx 는 재시도 안 함 / 5xx·네트워크 오류만 1회 재시도.

**공통**
- API 호출은 `api/{d}Api.js` 에서만 하고, 컴포넌트에서 `http` 를 직접 부르지 않는다.
- 실제 API 가 준비되면 `.env.dev` / `.env.prod` 의 `VITE_USE_MOCK=false` 로 바꾼다.

### 공통코드 스토어
| 기능 | 설명 |
| --- | --- |
| 그룹 단위 캐시 | TTL 30분, `sessionStorage` 에 저장 → 새로고침해도 재조회 안 함 |
| 요청 묶기 | 같은 tick 에 여러 컴포넌트가 요청한 그룹을 API 1회로 조회 |
| 중복 요청 제거 | 조회 중인 그룹은 기존 요청을 기다림 |
| 사용 여부 | `useYn='N'` 은 선택 목록에서 제외, 라벨 표시에는 사용 |

```jsx
// 컴포넌트
<CodeSelect group={CODE_GROUP.USER_STATUS} value={v} onChange={setV} placeholder="전체" />
<CodeLabel group={CODE_GROUP.DEPT} code={user.dept} />
const { codes, loading, getName } = useCommonCodes(CODE_GROUP.GENDER)

// React 밖
getCodeName(CODE_GROUP.USER_STATUS, 'ACTIVE') // '활성'

// 강제 새로고침 / 캐시 비우기
useCommonCodeStore.getState().loadCodes([CODE_GROUP.DEPT], { force: true })
useCommonCodeStore.getState().clear()
```

공통코드 그룹을 추가하려면 `CODE_GROUP` 에 상수를 추가하고, mock 사용 중이면 `mocks/data/commonCodes.js` 에 데이터를 추가한다.

## 검색조건 + Grid (`/samples/order`)

react-hook-form + zod + AG Grid. ERP 처럼 검색 필드가 많고 예외 규칙이 잦은 화면을 기준으로 한다.

### 조회 흐름
```
[조회 / Enter]
  ① 검증      orderSearchSchema (zod)          실패 → 첫 오류 필드 focus + alert, 필드 아래 메시지
  ② 변환      toOrderSearchParams(values)      화면 값 → API 파라미터 (이름/형식/조건부 제외)
  ③ 조회 전   beforeSearch(values, params)     false 반환 시 취소 (confirm 등)
  ④ 조회      grid.search(params)              + page/size/sort → orderQueries.search (TanStack Query)
  ⑤ 서버 오류 ApiError.data.fieldErrors        serverFieldMap 으로 해당 필드에 오류 표시
```

### 화면 하나의 파일 구성 (`pages/order-list/`)
| 파일 | 역할 | 예외가 생기면 |
| --- | --- | --- |
| `model/orderSearchSchema.js` | 폼 값, 기본값, 검증 규칙 | `superRefine` 에 규칙 추가 (path 로 표시 위치 지정) |
| `model/orderSearchParams.js` | 화면 값 → API 파라미터, 서버 필드명 매핑 | 해당 필드 변환 한 줄 수정 |
| `model/orderColumns.js` | 그리드 컬럼 (`col.date()`, `col.code()` ...) | 컬럼 추가/수정 |
| `ui/OrderListPage.jsx` | 검색 영역 배치 + 그리드 | 커스텀 필드는 `SearchItem` 안에 직접 JSX |

### 원칙
- **검증과 변환을 분리**: 스키마는 화면 값(`'2026-11-01'`, `'123-45-67890'`, `{code,name}`)만 검증하고, API 형식(`'20261101'`, `'1234567890'`, `custCd`)은 `toParams` 에서 만든다.
- **빈 값은 보내지 않음**: `cleanParams` 가 `''`, `null`, `undefined`, `[]` 를 제거. (`0`, `'N'` 은 유지)
- **페이지 이동/정렬은 마지막 조회 조건으로**: 조건을 바꾸고 조회를 누르지 않은 상태에서 페이지를 넘겨도 이전 조건 유지.
- **서버 페이징/정렬**: 그리드 정렬 클릭 → `sort=field,asc` 로 재조회 (`AppGrid serverSort`).

### 공통 모듈 (`shared/ui/search-form`, `shared/ui/data-grid`, `shared/ui/pagination`)
| 분류 | 항목 |
| --- | --- |
| 필드 | `TextField`(대문자 변환), `MaskedField`(사업자번호 등), `NumberRangeField`(콤마), `DateRangeField`(기간 버튼), `SelectField` / `RadioField` / `CheckboxGroupField`(공통코드 또는 고정 옵션), `CheckboxField`, `LookupField`(코드+명, 팝업 연동) |
| 검증 | `zText`, `zDate`, `zNumber`, `zBizNo`, `zLookup`, `refineDateRange`(필수/순서/최대기간), `refineNumberRange`, `refineRequiredIf`, 메시지 `MSG` |
| 변환 | `toYmd`, `toText`, `toDigits`, `toCsv`, `toYn`, `toStartOfDay`/`toEndOfDay`, `cleanParams` |
| 훅 | `useSearchForm`(검증→변환→조회 흐름), `useGridSearch`(TanStack Query 기반 페이징/정렬/캐시) |
| 그리드 | `AppGrid`(테마, 한글, 서버 정렬, 공통코드 갱신 시 셀 다시 그림), `col.*` 컬럼 정의, `Pagination` |

### 샘플에 들어있는 예외 규칙
- 주문번호를 입력하면 기간 필수/최대 3개월 규칙 해제, API 에도 기간을 보내지 않음
- 주문상태 '취소' 선택 시 '취소건 포함' 체크 필수
- 출고일 기준 + 주문완료/결제완료 상태 조합 불가
- 거래처 없이 1개월 초과 조회 시 confirm (`beforeSearch`)
- 거래정지 거래처(C0099) 선택 시 서버 검증 오류 → 거래처 필드에 표시

## Window Popup (`src/shared/lib/popup`)

| API | 사용 위치 | 설명 |
| --- | --- | --- |
| `usePopup({ url, width, height, position, handlers, onClose, onBlocked })` | 부모 (컴포넌트) | `open(data)` / `openForResult(data)` / `close()` / `isOpen`. handlers 는 최신 render 의 함수 사용, 언마운트 시 팝업 닫음. **컴포넌트 안에서는 항상 이 훅 사용** |
| `openPopup(url, name, options)` | 부모 (컴포넌트 밖) | 훅 없이 오픈. 차단 시 `onBlocked`(기본 alert) 후 `null`, 보낼 수 없는 data 면 `PopupDataError` throw |
| `openPopupForResult(url, name, options)` | 부모 (컴포넌트 밖) | 팝업이 `closeSelf(result)` 로 보낸 값으로 resolve, 그냥 닫히거나 차단되면 `null` |
| `openExternal(url, options)` | 부모 | 외부 사이트 열기. 보안을 위해 `noopener` 로 열며 통신, 닫힘/차단 감지 불가. `usePopup` / `openPopup` 에 외부 URL 을 주면 에러 |
| `closeAllPopups()` | 부모 | 이 창에서 연 팝업 모두 닫기 (로그아웃 등) |
| `usePopupData()` | 팝업 | 부모가 열 때 넘긴 data 수신 |
| `sendToOpener(type, payload)` | 팝업 | 부모의 `handlers[type]` 실행 |
| `closeSelf(result?)` | 팝업 | 결과 전송 후 닫기. 인자 없으면 그냥 닫기 |

- `position`: `'center'`(부모 창 기준, 기본) / `'screen-center'`(모니터 기준) / `{ left, top }`. 모니터 밖으로 나가지 않게 보정
- data 는 연 시점에 **복사**되어 전달된다 → 부모/팝업 데이터는 서로 독립. 팝업의 변경은 `handlers` / `closeSelf` 로만 부모에 반영되고, 연 뒤 바뀐 부모 값은 다시 열 때 반영된다
- 함수, AG Grid RowNode 등은 보낼 수 없다 → 그리드는 `getSelectedRows()` 를 넘긴다
- 같은 name 으로 다시 열면 이전 팝업은 닫힌 것으로 처리(`onClose`)하고 같은 창에 새로 로드한다
- 부모가 새로고침/이동되면 열려 있던 팝업도 닫힌다
- dayjs 같은 클래스 인스턴스는 에러 없이 메서드만 사라진 채 전달된다 → 날짜는 문자열로 넘긴다
- handlers 에서 state 를 누적할 때는 `setState(prev => ...)` 로 (팝업이 연달아 보내면 앞의 값이 사라질 수 있음)
- `onClick={closeSelf}` 처럼 쓰지 않는다 (클릭 이벤트가 결과로 넘어감) → `onClick={() => closeSelf()}`. `open` / `openForResult` 도 같다
- 팝업이 차단되면 라이브러리가 alert 를 띄운다 → 호출하는 쪽에서 try/catch 불필요 (`onBlocked` 로 변경 가능)
- `open()` 은 클릭 핸들러 안에서 바로 호출 (`await` 뒤나 `useEffect` 안이면 브라우저가 차단)

### 데이터 / 콜백 흐름

```
부모                                         팝업
open(data) / openPopup({ data, handlers }) ─▶ (로드)
          ◀── READY ──────────────────────  usePopupData()
          ── INIT(data 복사본) ────────────▶  data 수신
handlers[type](payload)     ◀─────────────  sendToOpener(type, payload)
openForResult 결과 / onClose ◀─────────────  closeSelf(result)
```

```jsx
// 부모
const userPopup = usePopup({
  url: USER_SEARCH_POPUP_URL,
  width: 480,
  height: 600,
  handlers: { [USER_SEARCH_MSG.ADD]: (u) => addUser(u) }, // 팝업이 호출할 콜백
})
userPopup.open({ keyword, selectedIds })                                        // 화면 데이터 → 팝업
const user = await userPopup.openForResult({ keyword })                         // 결과 받기 (닫히면 null)

// 팝업
const { data } = usePopupData()
sendToOpener(USER_SEARCH_MSG.ADD, user)   // 부모 콜백 실행
closeSelf(user)                           // 결과 보내고 닫기
```

### 새 팝업 추가하는 방법
1. 관련 도메인의 `model/xxxContract.js` 에 URL, (필요하면) 메시지 type, data 형태 정의 (`domains/user/model/userSearchContract.js` 참고) 후 도메인 `index.js` 에서 export
2. `pages/xxx-popup/ui/XxxPopup.jsx` + `index.js` 작성 후 `app/router/router.jsx` 의 `/popup` children 에 등록 → `PopupLayout`(메뉴 없음)으로 렌더링
3. 부모에서 `usePopup` 으로 호출 (컴포넌트 밖에서만 `openPopup` / `openPopupForResult`)
