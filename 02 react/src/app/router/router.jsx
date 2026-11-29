import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '../layout/MainLayout'
import { PopupLayout } from '../layout/PopupLayout'
import { ErrorPage } from '@/pages/error/ui/ErrorPage'
import { NotFoundPage } from '@/pages/not-found/ui/NotFoundPage'

/** 첫 진입 시 화면 파일을 받는 동안 표시 */
const loadingElement = <p className="desc">불러오는 중...</p>

/**
 * 라우트 구성
 * - MainLayout  : 헤더/사이드 메뉴가 있는 일반 페이지
 * - PopupLayout : window.open 으로 열리는 팝업 전용 페이지 (메뉴 없음)
 * - 화면은 lazy 로 등록 → 들어갈 때 해당 화면의 파일만 받는다
 * - 레이아웃 안쪽 errorElement : 화면 하나가 실패해도 메뉴는 유지된다. 바깥쪽은 레이아웃 자체가 실패했을 때
 */
export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: loadingElement,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { path: '/', element: <Navigate to="/samples/item" replace /> },
          { path: '/samples/popup-guide', lazy: async () => ({ Component: (await import('@/pages/popup-guide/ui/PopupGuidePage')).PopupGuidePage }) },
          { path: '/samples/item', lazy: async () => ({ Component: (await import('@/pages/item-list/ui/ItemListPage')).ItemListPage }) },
        ],
      },
    ],
  },
  {
    path: '/popup',
    element: <PopupLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: loadingElement,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          {
            path: 'guide',
            lazy: async () => ({ Component: (await import('@/pages/popup-guide-popup/ui/PopupGuidePopup')).PopupGuidePopup }),
          },
          {
            path: 'purchase-request',
            lazy: async () => ({ Component: (await import('@/pages/purchase-request-popup/ui/PurchaseRequestPopup')).PurchaseRequestPopup }),
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
