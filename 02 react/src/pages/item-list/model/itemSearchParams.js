/**
 * 재고 조회 — 화면 값 → API 파라미터 변환
 *
 * 필드별 변환을 한 줄씩 명시적으로 적는다. 백엔드 스펙이 바뀌거나 예외가 생기면 이 파일만 수정한다.
 */
import { cleanParams, toText, toYmd } from '@/shared/ui/search-form'

export function toItemSearchParams(v) {
  return cleanParams({
    fromDt: toYmd(v.fromDate), // '2026-11-01' → '20261101'
    toDt: toYmd(v.toDate),
    itemCd: toText(v.itemCode),
    itemNm: toText(v.itemName),
    itemTypeCd: v.itemType,
    useYn: v.useYn,
    minQty: v.minQty,
    maxQty: v.maxQty,
    belowSafeYn: v.belowSafeOnly ? 'Y' : undefined, // 체크했을 때만 보낸다
  })
}

/** 서버 필드 오류 매핑: API 파라미터명 → 폼 필드명 */
export const ITEM_SERVER_FIELD_MAP = {
  fromDt: 'fromDate',
  toDt: 'toDate',
  itemCd: 'itemCode',
  itemNm: 'itemName',
  itemTypeCd: 'itemType',
  useYn: 'useYn',
  minQty: 'minQty',
  maxQty: 'maxQty',
  belowSafeYn: 'belowSafeOnly',
}
