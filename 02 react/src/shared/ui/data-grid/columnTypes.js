/**
 * 자주 쓰는 컬럼 정의 조각
 * colDef 에 스프레드해서 사용: { field: 'amt', headerName: '금액', ...col.number() }
 */
import { getCodeSource } from '@/shared/lib/code-source'
import { formatBizNo, formatDate, formatNumber } from '@/shared/lib/format'

export const col = {
  /** 숫자 (우측 정렬, 콤마) */
  number: (fractionDigits = 0) => ({
    type: 'rightAligned',
    valueFormatter: (p) => formatNumber(p.value, fractionDigits),
  }),

  /** 날짜 ('YYYYMMDD' 등 → 'YYYY-MM-DD') */
  date: (format = 'YYYY-MM-DD') => ({
    cellClass: 'cell-center',
    valueFormatter: (p) => formatDate(p.value, format),
  }),

  /** 공통코드 → 명칭 (공통코드가 나중에 조회돼도 AppGrid 가 셀을 다시 그림) */
  code: (groupCode) => ({
    valueFormatter: (p) => getCodeSource().getName(groupCode, p.value, ''),
  }),

  /** 사업자번호 */
  bizNo: () => ({
    cellClass: 'cell-center',
    valueFormatter: (p) => formatBizNo(p.value),
  }),

  center: () => ({ cellClass: 'cell-center' }),
}
