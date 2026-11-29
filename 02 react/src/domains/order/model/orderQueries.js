/**
 * 주문 TanStack Query 정의 (쿼리 키 + 조회 함수)
 * 저장/삭제 후 목록 갱신: queryClient.invalidateQueries({ queryKey: orderKeys.all })
 */
import { queryOptions } from '@tanstack/react-query'
import { orderApi } from '../api/orderApi'

export const orderKeys = {
  all: ['order'],
  search: (params) => [...orderKeys.all, 'search', params],
}

export const orderQueries = {
  search: (params) => queryOptions({ queryKey: orderKeys.search(params), queryFn: () => orderApi.search(params) }),
}
