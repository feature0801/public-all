/**
 * 품목(재고) API
 * 파라미터/응답 필드명은 백엔드 명명 규칙을 그대로 따른다. 화면 값과의 변환은 페이지의 toParams 에서 한다.
 */
import { http, USE_MOCK } from '@/shared/api'

/**
 * Item : 품목 1건
 * - itemCd
 * - itemNm
 * - itemTypeCd
 * - unitCd
 * - stockQty : 현재 재고
 * - safeQty : 안전 재고
 * - lastInDt : 최종 입고일 YYYYMMDD
 * - useYn : 'N' 이면 거래 중지 품목
 */

/**
 * params : 품목 조회 API 파라미터 (값이 없으면 키 자체를 보내지 않음)
 * - fromDt : 최종 입고일 YYYYMMDD
 * - toDt
 * - itemCd
 * - itemNm
 * - itemTypeCd
 * - useYn
 * - minQty : 현재 재고
 * - maxQty
 * - belowSafeYn : 안전 재고 미달만
 */

export const itemApi = {
  /** GET /items?fromDt=...&page=1&size=20&sort=itemCd,asc → { items, total } */
  search(params, options) {
    // 동적 import → 운영 번들의 첫 로딩에 mock 데이터가 섞이지 않는다
    if (USE_MOCK) return import('@/mocks/itemMock').then((m) => m.mockSearchItems(params))
    return http.get('/items', { ...params }, options)
  },
}
