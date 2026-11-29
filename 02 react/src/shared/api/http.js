/**
 * 공통 HTTP 클라이언트 (fetch 기반)
 * - baseURL, JSON 직렬화, 쿼리 파라미터, 에러 변환, 타임아웃, 실패 로그를 한 곳에서 처리
 * - 인증 토큰 / 공통 헤더 / 401 처리 등은 request() 안에 추가
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

/** 응답을 기다리는 최대 시간(ms) */
const TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT) || 15_000

/** mock 사용 여부 (.env.dev / .env.prod 의 VITE_USE_MOCK) */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

/** 사용자에게 보여줄 메시지 (내부 에러 상세는 로그로만 남긴다) */
const MSG = {
  timeout: '응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요.',
  network: '서버에 연결할 수 없습니다. 네트워크 상태를 확인해주세요.',
  server: '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  request: '요청을 처리할 수 없습니다. 입력한 내용을 확인해주세요.',
}

/** API 실패. status 는 HTTP 상태 코드, 응답을 받지 못했으면(네트워크 오류, 타임아웃) 0 */
export class ApiError extends Error {
  status
  data

  constructor(status, message, data, cause) {
    super(message, { cause })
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

/** fetch + 본문 읽기. 응답을 받지 못하면 ApiError(0) */
async function send(method, url, options) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  try {
    const res = await fetch(buildUrl(url, options.params), {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
    })
    return { res, text: await res.text() }
  } catch (e) {
    if (options.signal?.aborted) throw e // 호출한 쪽에서 취소한 것은 실패가 아니다
    console.error(`[http] ${method} ${url} 응답 없음`, e)
    throw new ApiError(0, timeout.aborted ? MSG.timeout : MSG.network, undefined, e)
  }
}

async function request(method, url, options = {}) {
  const { res, text } = await send(method, url, options)

  let data
  let parseError
  try {
    data = text ? JSON.parse(text) : undefined
  } catch (e) {
    parseError = e // 프록시/게이트웨이가 HTML 오류 페이지를 준 경우 등
  }

  if (!res.ok || parseError) {
    console.error(`[http] ${method} ${url} 실패 (${res.status})`, parseError ?? data)
    // 4xx 는 서버가 사용자에게 알리는 메시지, 그 외는 내부 오류이므로 공통 문구
    const isClientError = res.status >= 400 && res.status < 500
    const message = isClientError ? (data?.message ?? MSG.request) : MSG.server
    throw new ApiError(res.status, message, data, parseError)
  }
  return data
}

export const http = {
  get: (url, params, options) => request('GET', url, { ...options, params }),
  post: (url, body, options) => request('POST', url, { ...options, body }),
  put: (url, body, options) => request('PUT', url, { ...options, body }),
  delete: (url, options) => request('DELETE', url, options),
}
