/** 재고 조회 — 그리드에서 선택한 행에 대한 업무 검증 */

const MAX_SELECTION = 10

/** 발주 요청할 수 있는 선택인지. 문제가 있으면 메시지, 없으면 undefined */
export function checkPurchaseSelection(rows) {
  if (rows.length === 0) return '발주 요청할 품목을 선택해주세요.'
  if (rows.length > MAX_SELECTION) return `발주 요청은 한 번에 ${MAX_SELECTION}건까지 할 수 있습니다.`

  const stopped = rows.find((r) => r.useYn === 'N')
  if (stopped) return `거래중지 품목은 발주 요청할 수 없습니다. (${stopped.itemCd} ${stopped.itemNm})`
  return undefined
}
