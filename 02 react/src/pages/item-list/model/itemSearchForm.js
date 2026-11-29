/**
 * 재고 조회 — 검색조건 기본값, 검증 (화면 값)
 *
 * 업무 예외 규칙은 validateItemSearch 에 계속 추가한다. 필드명을 key 로 주면 해당 필드 아래에 메시지가 표시된다.
 */
import { checkDateRange, checkNumber, checkNumberRange, checkText, getRecentMonthsRange } from '@/shared/ui/search-form'

export const USE_YN_OPTIONS = [
  { value: 'Y', label: '거래중' },
  { value: 'N', label: '거래중지' },
]

const MAX_QTY = 999_999

/** [예외] 안전재고 미달만 조회할 때는 재고수량 조건을 함께 쓸 수 없음 */
function checkBelowSafeOnly(v) {
  if (!v.belowSafeOnly || (v.minQty === null && v.maxQty === null)) return undefined
  return '"안전재고 미달만"은 재고수량 조건과 함께 사용할 수 없습니다.'
}

/** 화면 값 → { 필드명: 오류 메시지 } */
export function validateItemSearch(v) {
  const period = checkDateRange(v.fromDate, v.toDate, { label: '최종입고일', required: true, maxMonths: 6 })

  return {
    fromDate: period.from,
    toDate: period.to,
    itemCode: checkText(v.itemCode, {
      label: '품목코드',
      min: 3,
      max: 10,
      pattern: /^[A-Z0-9]+$/,
      patternMessage: '품목코드는 영문 대문자와 숫자만 입력할 수 있습니다.',
    }),
    itemName: checkText(v.itemName, { label: '품목명', min: 2, max: 30 }),
    minQty: checkNumber(v.minQty, { label: '최소수량', max: MAX_QTY }),
    maxQty:
      checkNumber(v.maxQty, { label: '최대수량', max: MAX_QTY }) ??
      checkNumberRange(v.minQty, v.maxQty, { label: '재고수량' }),
    belowSafeOnly: checkBelowSafeOnly(v),
  }
}

/** 기본값 — 날짜는 호출 시점 기준이어야 하므로 함수로 */
export function getItemSearchDefaults() {
  const [fromDate, toDate] = getRecentMonthsRange(3)
  return {
    fromDate,
    toDate,
    itemCode: '',
    itemName: '',
    itemType: '',
    useYn: '',
    minQty: null,
    maxQty: null,
    belowSafeOnly: false,
  }
}
