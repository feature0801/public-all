/** 품목 TanStack Query 정의 (쿼리 키 + 조회 함수) */
import { queryOptions } from '@tanstack/react-query'
import { itemApi } from '../api/itemApi'

export const itemKeys = {
  all: ['item'],
  search: (params) => [...itemKeys.all, 'search', params],
}

export const itemQueries = {
  search: (params) =>
    queryOptions({
      queryKey: itemKeys.search(params),
      queryFn: ({ signal }) => itemApi.search(params, { signal }),
    }),
}
