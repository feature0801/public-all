/**
 * 공통 HTTP 클라이언트 (fetch 기반)
 * - baseURL, JSON 직렬화, 쿼리 파라미터, 에러 변환을 한 곳에서 처리
 * - 인증 토큰 / 공통 헤더 / 401 처리 등은 request() 안에 추가
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

/** mock 사용 여부 (.env.dev / .env.prod 의 VITE_USE_MOCK) */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export class ApiError extends Error {
  status
  data

  constructor(status, message, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function buildUrl(url, params) {
  const query = new URLSearchParams()
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) query.append(k, String(v))
  })
  const qs = query.toString()
  return `${BASE_URL}${url}${qs ? `?${qs}` : ''}`
}

async function request(method, url, options = {}) {
  const res = await fetch(buildUrl(url, options.params), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  })

  const text = await res.text()
  const data = text ? JSON.parse(text) : undefined

  if (!res.ok) {
    const message = data?.message ?? `요청 실패 (${res.status})`
    throw new ApiError(res.status, message, data)
  }
  return data
}

export const http = {
  get: (url, params, options) => request('GET', url, { ...options, params }),
  post: (url, body, options) => request('POST', url, { ...options, body }),
  put: (url, body, options) => request('PUT', url, { ...options, body }),
  delete: (url, options) => request('DELETE', url, options),
}
