import { mockSearchCustomers } from '@/mocks/customerMock'
import { http, USE_MOCK } from '@/shared/api'

/**
 * Customer : 거래처 1건
 * - custCd
 * - custNm
 * - bizRegNo
 * - stopYn : 거래정지 여부
 */

export const customerApi = {
  /** GET /customers?keyword= (코드/명/사업자번호 부분일치) */
  search(keyword) {
    if (USE_MOCK) return mockSearchCustomers(keyword)
    return http.get('/customers', { keyword })
  },
}
