/**
 * 주문 API
 * 파라미터/응답 필드명은 백엔드(ERP) 명명 규칙을 그대로 따른다고 가정 (ordNo, custCd, fromDt ...)
 * → 화면 폼 필드명과 다를 수 있으며, 변환은 페이지의 toParams 에서 한다.
 */
import { mockSearchOrders } from '@/mocks/orderMock'
import { http, USE_MOCK } from '@/shared/api'

/**
 * Order : 주문 1건
 * - ordNo
 * - ordDt : YYYYMMDD
 * - payDt
 * - shipDt
 * - custCd
 * - custNm
 * - bizRegNo
 * - deptCd
 * - ordStatCd
 * - payMthdCd
 * - ordAmt
 * - mgrNm
 * - itemNm
 */

/**
 * params : 주문 조회 API 파라미터 (값이 없으면 키 자체를 보내지 않음)
 * - dateType : 기간 기준
 * - fromDt : YYYYMMDD
 * - toDt
 * - ordNo
 * - custCd
 * - ordStatCds : 콤마 구분 (ORDERED,PAID)
 * - deptCd
 * - payMthdCd
 * - minAmt
 * - maxAmt
 * - bizRegNo : 숫자 10자리
 * - mgrNm
 * - inclCnclYn : 취소건 포함
 */

export const orderApi = {
  /** GET /orders?fromDt=...&page=1&size=20&sort=ordDt,desc */
  search(params) {
    if (USE_MOCK) return mockSearchOrders(params)
    return http.get('/orders', { ...params })
  },
}
