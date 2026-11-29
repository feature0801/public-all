/**
 * 발주 요청 팝업 계약 (부모 ↔ 팝업 공용)
 * - 결과 : closeSelf(request) → 부모의 open 이 request 를 받음. 닫기 버튼(closeSelf())이면 null
 */
export const PURCHASE_REQUEST_POPUP_URL = '/popup/purchase-request'

/**
 * data : 부모 → 팝업 으로 넘기는 데이터
 * - items : 그리드에서 선택한 품목 목록 (필드는 itemApi 의 Item 참고)
 */

/**
 * request : 팝업 → 부모 로 돌려주는 결과
 * - reason : 요청 사유
 * - lines : [{ itemCd, itemNm, qty }]
 */
