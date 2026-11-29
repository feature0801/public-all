/**
 * 발주 요청 — 입력 기본값, 검증
 */
import { checkNumber, checkText } from '@/shared/ui/search-form'

const MAX_QTY = 9_999

/** 선택한 품목 → 품목별 요청 수량 { itemCd: qty }. 안전재고에 부족한 만큼을 기본으로 채운다 (부족하지 않으면 빈 값) */
export function getDefaultQtys(items) {
  return Object.fromEntries(
    items.map((item) => [item.itemCd, item.safeQty > item.stockQty ? item.safeQty - item.stockQty : null]),
  )
}

/** 입력값 → { reason: 메시지, qtys: { itemCd: 메시지 } }. 메시지가 없는(undefined) 항목은 정상 */
export function validatePurchaseRequest({ reason, qtys }) {
  return {
    reason: checkText(reason, { label: '요청 사유', required: true, max: 100 }),
    qtys: Object.fromEntries(
      Object.entries(qtys).map(([itemCd, qty]) => [
        itemCd,
        checkNumber(qty, { label: '요청수량', required: true, min: 1, max: MAX_QTY }),
      ]),
    ),
  }
}

export function hasError({ reason, qtys }) {
  return !!reason || Object.values(qtys).some((message) => message)
}
