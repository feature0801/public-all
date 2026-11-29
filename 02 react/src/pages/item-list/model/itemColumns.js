import { CODE_GROUP } from '@/domains/common-code'
import { col } from '@/shared/ui/data-grid'

/** 재고 목록 컬럼 — field 명이 서버 정렬 파라미터(sort=field,dir)로 그대로 전달됨 */
export const itemColumns = [
  { field: 'itemCd', headerName: '품목코드', width: 120 },
  { field: 'itemNm', headerName: '품목명', flex: 1, minWidth: 150 },
  { field: 'itemTypeCd', headerName: '품목구분', width: 110, ...col.code(CODE_GROUP.ITEM_TYPE) },
  { field: 'unitCd', headerName: '단위', width: 90, ...col.code(CODE_GROUP.ITEM_UNIT) },
  { field: 'stockQty', headerName: '현재재고', width: 110, ...col.number() },
  { field: 'safeQty', headerName: '안전재고', width: 110, ...col.number() },
  { field: 'lastInDt', headerName: '최종입고일', width: 120, ...col.date() },
  { field: 'useYn', headerName: '거래', width: 80, ...col.center() },
]
