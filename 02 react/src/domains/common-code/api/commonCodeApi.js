/**
 * 공통코드 API
 * 화면/스토어는 이 모듈만 사용하고, mock 여부는 여기서 분기한다.
 * 실제 API 가 준비되면 .env.dev / .env.prod 의 VITE_USE_MOCK=false 로 바꾸면 된다.
 */
import { mockGetCommonCodes } from '@/mocks/commonCodeMock'
import { http, USE_MOCK } from '@/shared/api'

/**
 * CommonCode : 공통코드 1건
 * - groupCode : 그룹 코드 (예: USER_STATUS)
 * - code : 코드 값 (예: ACTIVE)
 * - name : 화면 표시명 (예: 활성)
 * - sortOrder : 정렬 순서
 * - useYn : 사용 여부 — 'N' 은 기본적으로 선택 목록에서 숨기고, 기존 데이터 표시(라벨)에는 사용
 */

export const commonCodeApi = {
  /**
   * 여러 그룹의 공통코드를 한 번에 조회
   * GET /common-codes?groups=USER_STATUS,DEPT
   * 응답: { USER_STATUS: CommonCode[], DEPT: CommonCode[] }
   */
  getCodes(groupCodes) {
    if (USE_MOCK) return mockGetCommonCodes(groupCodes)
    return http.get('/common-codes', { groups: groupCodes.join(',') })
  },
}
