/**
 * Window Popup 유틸
 *
 * [부모] 컴포넌트 안에서는 usePopup 훅만 사용한다 (언마운트 시 팝업 닫기, 최신 handlers 보장).
 *       아래 함수는 컴포넌트 밖(일반 함수)에서 쓸 때만 사용.
 * - openPopup(url, name, { width, height, position, data, handlers, onClose, onBlocked })
 * - openPopupForResult(url, name, options) : 팝업이 closeSelf(result) 로 보낸 값을 Promise 로 (그냥 닫히면 null)
 * - closeAllPopups()
 * - openExternal(url, options) : 외부 사이트 열기. 통신/닫힘 감지 불가
 *
 * [팝업]
 * - usePopupData()                 : 부모가 넘긴 data (부모가 update 하면 갱신)
 * - sendToOpener(type, payload)    : 부모의 handlers[type] 실행 (팝업은 열린 채로)
 * - closeSelf(result?)             : 결과를 보내고 닫기. 인자 없이 호출하면 그냥 닫기(부모는 null 을 받음)
 *
 * - 데이터는 postMessage(structured clone)로 "복사"되어 전달된다 → 부모와 팝업의 데이터는 서로 독립.
 * - 함수는 보낼 수 없으므로, 콜백은 부모에 등록하고 팝업이 이름(type)으로 호출한다.
 * - 같은 name 으로 다시 열면 이전 팝업은 닫힌 것으로 처리(onClose)하고 같은 창에 새로 로드한다.
 * - 부모가 새로고침/이동되면 열려 있던 팝업도 닫힌다 (결과를 받을 곳이 없어지므로).
 * - 팝업이 차단되면 기본으로 alert 를 띄운다 (onBlocked 로 변경 가능).
 */

const SOURCE = 'app-popup'
/** 팝업 → 부모 : 로드 완료, data 요청 */
const READY = '__popup_ready__'
/** 부모 → 팝업 : data 전달 */
const INIT = '__popup_init__'
/** 팝업 → 부모 : closeSelf(result) 의 결과 */
const RESULT = '__popup_result__'

/** 창 이름 앞에 붙는 값. 부모와 팝업이 같은 name 을 써도 서로 다른 창이 되게 한다 (팝업 안에서 팝업을 열 때) */
const WINDOW_ID = Math.random().toString(36).slice(2)

const BLOCKED_MESSAGE = '팝업이 차단되었습니다. 브라우저의 팝업 차단 설정을 확인해주세요.'

/**
 * position : 팝업 위치 (어느 경우든 모니터 밖으로 나가지 않게 보정)
 * - 'center'        : 부모 브라우저 창 기준 가운데 (기본)
 * - 'screen-center' : 부모 창이 있는 모니터 기준 가운데
 * - { left, top }   : 모니터 좌표(px)
 */

/**
 * openPopup / usePopup 옵션
 * - width : 기본 600
 * - height : 기본 500
 * - position : 기본 'center'
 * - data : 팝업에 넘길 데이터. 연 시점에 복사된다 (함수, AG Grid RowNode 등은 불가. dayjs 는 문자열로 바꿔서)
 * - handlers : 팝업이 sendToOpener(type, payload) 로 호출할 콜백. key 가 type
 * - onClose : 팝업이 닫혔을 때 (사용자가 닫음 / closePopup / 같은 name 으로 다시 열림)
 * - onBlocked : 팝업이 차단되었을 때. 기본은 alert
 */

/**
 * 팝업에 보낼 수 없는 값(함수, Proxy, 이벤트 객체 등)이 있을 때.
 * 클래스 인스턴스(dayjs 등)는 에러 없이 메서드만 사라진 채 전달되므로 주의 → 날짜는 문자열로 넘긴다.
 */
export class PopupDataError extends Error {
  constructor(cause) {
    super(
      '팝업에 전달할 수 없는 데이터가 포함되어 있습니다. 순수 데이터(객체/배열/문자열/숫자/Date 등)만 넘겨주세요. ' +
        `그리드라면 getSelectedNodes() 대신 getSelectedRows() 를 사용하세요. (${cause?.message ?? cause})`,
      { cause },
    )
    this.name = 'PopupDataError'
  }
}

/* ------------------------------------------------------------------ */
/* 공통                                                                */
/* ------------------------------------------------------------------ */

/** from 창에서 온 우리 메시지인지 (확장 프로그램 등 다른 postMessage 무시) */
function isPopupMessage(event, from) {
  return (
    !!from &&
    event.source === from &&
    event.origin === window.location.origin &&
    event.data?.source === SOURCE &&
    typeof event.data.type === 'string'
  )
}

function post(target, type, payload) {
  if (target.closed) return false
  try {
    target.postMessage({ source: SOURCE, type, payload }, window.location.origin)
  } catch (e) {
    throw e?.name === 'DataCloneError' ? new PopupDataError(e) : e
  }
  return true
}

/** postMessage 와 같은 방식으로 미리 복사 → 보낼 수 없는 값은 창을 열기 전에 에러, 연 시점 값으로 고정 */
function snapshot(data) {
  try {
    return structuredClone(data)
  } catch (e) {
    throw new PopupDataError(e)
  }
}

/* ------------------------------------------------------------------ */
/* 부모 창                                                              */
/* ------------------------------------------------------------------ */

function buildFeatures({ width = 600, height = 500, position = 'center' }) {
  // 부모 창이 있는 모니터의 사용 가능 영역. 멀티 모니터에서는 음수일 수 있다 (availLeft/Top 은 비표준)
  const s = window.screen
  const area = { left: s.availLeft ?? 0, top: s.availTop ?? 0, width: s.availWidth, height: s.availHeight }

  let left
  let top
  if (position === 'center') {
    left = window.screenX + (window.outerWidth - width) / 2
    top = window.screenY + (window.outerHeight - height) / 2
  } else if (position === 'screen-center') {
    left = area.left + (area.width - width) / 2
    top = area.top + (area.height - height) / 2
  } else {
    left = position.left
    top = position.top
  }

  // 모니터 안으로 보정 (팝업이 화면보다 크면 왼쪽/위쪽 끝)
  const clamp = (v, min, room) => Math.round(Math.max(min, Math.min(v, min + room)))
  return [
    `width=${width}`,
    `height=${height}`,
    `left=${clamp(left, area.left, area.width - width)}`,
    `top=${clamp(top, area.top, area.height - height)}`,
    'scrollbars=yes',
    'resizable=yes',
  ].join(',')
}

/** name 별로 열려 있는 팝업 */
const sessions = new Map()

/**
 * 같은 사이트의 화면을 팝업으로 연다 (외부 사이트는 openExternal). 차단되면 onBlocked(기본 alert) 호출 후 null 반환.
 * @throws PopupDataError data 에 보낼 수 없는 값이 있는 경우 (창을 열기 전에 검사)
 */
export function openPopup(url, name, options = {}) {
  if (new URL(url, window.location.href).origin !== window.location.origin) {
    throw new Error(`외부 URL 은 openExternal 로 열어주세요. (${url})`)
  }
  const { handlers = {}, owner, onClose, onBlocked = () => alert(BLOCKED_MESSAGE) } = options
  const data = snapshot(options.data)

  const win = window.open(url, `${WINDOW_ID}_${name}`, buildFeatures(options))
  // 차단 시 null 이거나, 일부 브라우저는 closed=true 인 창을 돌려준다
  if (!win || win.closed) {
    onBlocked()
    return null
  }

  // 같은 name 이면 같은 창에 새 URL 이 로드되므로 이전 팝업은 닫힌 것으로 처리
  sessions.get(name)?.end()

  const session = { win, data, owner, end: () => {} }

  const onMessage = (event) => {
    if (!isPopupMessage(event, win)) return
    const { type, payload } = event.data
    // 팝업이 로드(또는 새로고침)될 때마다 READY → 현재 data 로 응답
    if (type === READY) post(win, INIT, session.data)
    else handlers[type]?.(payload)
  }
  window.addEventListener('message', onMessage)

  // 창 닫힘은 이벤트가 없으므로 polling 으로 감지
  const timer = window.setInterval(() => {
    if (win.closed) session.end()
  }, 300)

  session.end = () => {
    if (sessions.get(name) !== session) return // 이미 끝난 세션
    sessions.delete(name)
    window.removeEventListener('message', onMessage)
    window.clearInterval(timer)
    try {
      onClose?.()
    } catch (e) {
      console.error('[popup] onClose 오류', e) // 여기서 멈추면 다른 팝업 처리까지 막히므로 로그만 남긴다
    }
  }

  sessions.set(name, session)
  win.focus()
  return win
}

/**
 * 팝업을 열고, 팝업이 closeSelf(result) 로 보낸 값을 기다린다. 결과 없이 닫히거나 차단되면 null.
 *
 * @example
 * const user = await openPopupForResult('/popup/user-search', 'userSearch', { data: { keyword } })
 */
export function openPopupForResult(url, name, options = {}) {
  // resolve 는 처음 1번만 적용되므로 결과 수신 후의 닫힘(null)은 무시된다. PopupDataError 는 reject 가 된다
  return new Promise((resolve) => {
    const win = openPopup(url, name, {
      ...options,
      handlers: { ...options.handlers, [RESULT]: (payload) => resolve(payload ?? null) },
      onClose: () => {
        resolve(null)
        options.onClose?.()
      },
    })
    if (!win) resolve(null)
  })
}

/**
 * 외부 사이트를 새 창으로 연다.
 * noopener 로 열어 외부 사이트가 우리 화면을 조작할 수 없다. 대신 통신, 닫힘/차단 감지는 불가.
 */
export function openExternal(url, options = {}) {
  window.open(url, '_blank', `${buildFeatures(options)},noopener`)
}

function closeSession(session) {
  session.win.close()
  session.end()
}

/** 이 창에서 연 모든 팝업을 닫는다 (예: 로그아웃) */
export function closeAllPopups() {
  ;[...sessions.values()].forEach(closeSession)
}

// 부모가 새로고침/이동되면 결과를 받을 곳이 없으므로 팝업도 닫는다
window.addEventListener('pagehide', closeAllPopups)

/* ---------- 아래 3개는 usePopup 전용. 같은 name 이라도 자기(owner)가 연 팝업만 다룬다 ---------- */

function findSession(name, owner) {
  const session = sessions.get(name)
  return session?.owner === owner ? session : undefined
}

/** 열려 있는 팝업의 data 를 바꾼다. 보낼 수 없는 값이면 로그만 남기고 false (useEffect 에서 불러도 화면이 죽지 않게) */
export function updatePopupData(name, owner, data) {
  const session = findSession(name, owner)
  if (!session) return false
  try {
    session.data = snapshot(data)
    return post(session.win, INIT, session.data)
  } catch (e) {
    console.error('[popup] update 오류', e)
    return false
  }
}

export function isPopupOpen(name, owner) {
  return !!findSession(name, owner)
}

/** 팝업을 닫는다 (onClose 호출됨) */
export function closePopup(name, owner) {
  const session = findSession(name, owner)
  if (session) closeSession(session)
}

/* ------------------------------------------------------------------ */
/* 팝업 창                                                              */
/* ------------------------------------------------------------------ */

/** 현재 창이 부모 창에 의해 열린 팝업인지 */
export function isOpenedAsPopup() {
  return !!window.opener && !window.opener.closed
}

/** 부모의 handlers[type] 실행. 부모가 없으면 false */
export function sendToOpener(type, payload) {
  return isOpenedAsPopup() && post(window.opener, type, payload)
}

/**
 * 결과를 부모에게 보내고 팝업을 닫는다. 인자 없이 호출하면 결과 없이 닫기.
 * onClick={closeSelf} 로 쓰면 클릭 이벤트가 결과로 넘어간다 → onClick={() => closeSelf()}
 */
export function closeSelf(result) {
  try {
    if (result !== undefined) sendToOpener(RESULT, result)
  } catch (e) {
    alert(e.message) // 창이 닫히면 콘솔도 사라지므로 alert 로 알린다
  }
  window.close()
}

/** (usePopupData 용) 부모 data 수신을 구독하고 부모에게 data 를 요청한다. 해제 함수 반환 */
export function subscribeOpenerData(listener) {
  const onMessage = (event) => {
    if (isPopupMessage(event, window.opener) && event.data.type === INIT) listener(event.data.payload)
  }
  window.addEventListener('message', onMessage)
  sendToOpener(READY)
  return () => window.removeEventListener('message', onMessage)
}
