/**
 * GET /items 더미 구현 — 실제 서버처럼 필터 / 정렬 / 페이징 / 서버 검증을 수행
 */
import { ApiError } from '@/shared/api'
import { ITEMS } from './data/items'
import { mockResponse } from './mockUtils'

export function mockSearchItems(params) {
  return mockResponse('GET /items', params, () => {
    /* ---------- 서버 검증 (화면 검증을 통과해도 서버 규칙으로 막히는 경우) ---------- */
    if (params.itemTypeCd === 'SERVICE') {
      throw new ApiError(400, '검색조건 오류', {
        fieldErrors: [{ field: 'itemTypeCd', message: '용역은 재고를 관리하지 않아 조회할 수 없습니다.' }],
      })
    }

    /* ---------- 필터 ---------- */
    let rows = ITEMS.filter((item) => {
      if (params.fromDt && item.lastInDt < params.fromDt) return false
      if (params.toDt && item.lastInDt > params.toDt) return false
      if (params.itemCd && !item.itemCd.includes(params.itemCd)) return false
      if (params.itemNm && !item.itemNm.includes(params.itemNm)) return false
      if (params.itemTypeCd && item.itemTypeCd !== params.itemTypeCd) return false
      if (params.useYn && item.useYn !== params.useYn) return false
      if (params.minQty != null && item.stockQty < params.minQty) return false
      if (params.maxQty != null && item.stockQty > params.maxQty) return false
      if (params.belowSafeYn === 'Y' && item.stockQty >= item.safeQty) return false
      return true
    })

    /* ---------- 정렬 ---------- */
    if (params.sort) {
      const [field, dir] = params.sort.split(',')
      const sign = dir === 'desc' ? -1 : 1
      rows = [...rows].sort((a, b) => (a[field] < b[field] ? -1 : a[field] > b[field] ? 1 : 0) * sign)
    }

    /* ---------- 페이징 ---------- */
    const start = (params.page - 1) * params.size
    return { items: rows.slice(start, start + params.size), total: rows.length }
  })
}
