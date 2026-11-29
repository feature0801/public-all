/**
 * OptionsError props
 * - onReload : 다시 조회
 */

/** 선택 옵션(공통코드) 조회 실패 안내 */
export function OptionsError({ onReload }) {
  return (
    <p className="field-error" role="alert">
      목록을 불러오지 못했습니다.{' '}
      <button type="button" className="link-btn" onClick={onReload}>
        다시 시도
      </button>
    </p>
  )
}
