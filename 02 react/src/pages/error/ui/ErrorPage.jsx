import { useEffect } from 'react'
import { Link, useLocation, useRouteError } from 'react-router-dom'
import { closeSelf, isOpenedAsPopup } from '@/shared/lib/popup'

/** 라우트 errorElement — 화면 렌더링/로드 실패 시 해당 화면 자리에만 표시 (내부 에러 상세는 로그로만 남긴다) */
export function ErrorPage() {
  const error = useRouteError()
  const { pathname } = useLocation()

  useEffect(() => {
    console.error('[route]', pathname, error)
  }, [error, pathname])

  return (
    <div className="not-found">
      <h1>오류</h1>
      <p>화면을 표시하지 못했습니다. 잠시 후 다시 시도해주세요.</p>
      <p>
        <button onClick={() => window.location.reload()}>다시 시도</button>
      </p>
      {isOpenedAsPopup() ? (
        <button className="secondary" onClick={() => closeSelf()}>
          닫기
        </button>
      ) : (
        <Link to="/">홈으로</Link>
      )}
    </div>
  )
}
