import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <section>
      <h1>React Sample Project</h1>
      <p className="desc">다른 프로젝트에서 참고하기 위한 기본 구조와 공통 로직 모음입니다.</p>

      <h2>디렉토리 구조</h2>
      <pre className="code">{`src/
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
└── mocks/                    # 더미 API / 더미 데이터`}</pre>

      <h2>샘플 목록</h2>
      <ul className="sample-list">
        <li>
          <Link to="/samples/popup">Window Popup</Link>
          <span> — 팝업 열기/닫기, 차단 감지, 부모↔팝업 데이터 전달</span>
        </li>
        <li>
          <Link to="/samples/common-code">공통코드 (zustand)</Link>
          <span> — 공통코드 캐시 스토어, 요청 묶기, CodeSelect / CodeLabel</span>
        </li>
        <li>
          <Link to="/samples/order">주문 조회 (검색+Grid)</Link>
          <span> — 검색조건 검증(zod), API 파라미터 변환, AG Grid 서버 페이징/정렬</span>
        </li>
      </ul>
    </section>
  )
}
