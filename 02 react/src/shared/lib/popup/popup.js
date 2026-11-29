/**
 * Window Popup — 부모와 팝업이 postMessage 로 통신한다. 사용법은 README 참고
 * - 부모 : usePopup, closeAllPopups, openExternal
 * - 팝업 : usePopupData, sendToOpener, closeSelf
 *
 * 닫힘은 팝업이 closeSelf 를 호출할 때 부모에 알려진다. X 버튼으로 닫으면 부모는 그 순간을 알 수 없고,
 * 같은 팝업을 다시 열거나 화면을 떠날 때 정리된다.
 */

const SOURCE = 'app-popup'

// 공통 메시지 type
const READY = '__popup_ready__' // 팝업 → 부모 : 로드 완료, data 요청
const INIT = '__popup_init__' // 부모 → 팝업 : data 전달
const CLOSE = '__popup_close__' // 팝업 → 부모 : closeSelf(result) 로 닫음

// 창마다 다른 값. 다른 탭이나 팝업이 같은 name 을 써도 서로의 창을 빼앗지 않게 한다
const WINDOW_ID = Math.random().toString(36).slice(2)

/* ------------------------------------------------------------------ */
/* 공통                                                                */
/* ------------------------------------------------------------------ */

/** from 창에서 온 팝업 메시지인지 (확장 프로그램 등 다른 postMessage 무시) */
function isPopupMessage(event, from) {
  return (
    !!from && event.source === from && event.origin === window.location.origin && event.data?.source === SOURCE
  )
}

/** 함수처럼 복사할 수 없는 값이 있으면 이해하기 쉬운 에러로 바꿔 던진다 */
function withDataError(copy) {
  try {
    return copy()
  } catch (e) {
    throw new Error(
      `팝업에 전달할 수 없는 데이터입니다. 함수나 화면 객체를 뺀 순수 데이터만 넘겨주세요. (${e.message})`,
      { cause: e },
    )
  }
}

function post(target, type, payload) {
  withDataError(() => target.postMessage({ source: SOURCE, type, payload }, window.location.origin))
}

/* ------------------------------------------------------------------ */
/* 부모 창                                                              */
/* ------------------------------------------------------------------ */

/**
 * position : 어느 경우든 모니터 밖으로 나가지 않게 보정
 * - 'center' : 부모 브라우저 창 가운데 (기본)
 * - 'screen-center' : 모니터 가운데
 * - { left, top } : 모니터 좌표(px)
 */
function buildFeatures({ width = 600, height = 500, position = 'center' }) {
  // 부모 창이 있는 모니터의 사용 가능 영역 (availLeft/Top 은 비표준, 멀티 모니터에서는 음수일 수 있다)
  const { availLeft = 0, availTop = 0, availWidth, availHeight } = window.screen

  let left
  let top
  if (position === 'center') {
    left = window.screenX + (window.outerWidth - width) / 2
    top = window.screenY + (window.outerHeight - height) / 2
  } else if (position === 'screen-center') {
    left = availLeft + (availWidth - width) / 2
    top = availTop + (availHeight - height) / 2
  } else {
    left = position.left
    top = position.top
  }

  // 팝업이 모니터보다 크면 왼쪽/위쪽 끝에 맞춘다
  const clamp = (value, min, room) => Math.round(Math.max(min, Math.min(value, min + room)))
  left = clamp(left, availLeft, availWidth - width)
  top = clamp(top, availTop, availHeight - height)
  return `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
}

/** name → 열려 있는 팝업 */
const popups = new Map()

/**
 * (usePopup 전용) 팝업을 열고 { result, close } 를 돌려준다. 차단되면 안내 후 null
 * - result : closeSelf(result) 의 값. 결과 없이 끝나면 null
 * - close : 팝업 닫기. 이미 끝난 팝업이면 아무 일도 하지 않는다
 */
export function openPopup(url, name, { data, onMessage, ...size }) {
  if (new URL(url, window.location.href).origin !== window.location.origin) {
    throw new Error(`외부 URL 은 openExternal 로 열어주세요. (${url})`)
  }
  // 창을 열기 전에 검사하고, 연 시점의 값으로 고정한다
  const copied = withDataError(() => structuredClone(data))

  const win = window.open(url, `${SOURCE}_${WINDOW_ID}_${name}`, buildFeatures(size))
  // 차단 시 일부 브라우저는 null 대신 closed=true 인 창을 돌려준다
  if (!win || win.closed) {
    alert('팝업이 차단되었습니다. 브라우저의 팝업 차단 설정을 확인해주세요.')
    return null
  }
  // 같은 name 이면 같은 창을 다시 쓰므로 이전 팝업은 끝낸다
  popups.get(name)?.end()

  let resolve
  const result = new Promise((r) => {
    resolve = r
  })

  const listener = (event) => {
    if (!isPopupMessage(event, win)) return
    const { type, payload } = event.data
    if (type === READY) post(win, INIT, copied) // 팝업이 새로고침될 때도 다시 전달
    else if (type === CLOSE) popup.end(payload)
    else onMessage(type, payload)
  }

  const popup = {
    result,
    end: (value = null) => {
      if (popups.get(name) !== popup) return // 이미 끝난 팝업
      popups.delete(name)
      window.removeEventListener('message', listener)
      resolve(value)
    },
    close: () => {
      if (popups.get(name) !== popup) return // 이미 끝난 팝업 (창은 다른 곳에서 쓰는 중일 수 있다)
      win.close()
      popup.end()
    },
  }
  popups.set(name, popup)
  window.addEventListener('message', listener)
  win.focus()
  return popup
}

/** 이 창에서 연 모든 팝업을 닫는다 (예: 로그아웃) */
export function closeAllPopups() {
  popups.forEach((popup) => popup.close())
}

// 부모가 새로고침/이동되면 결과를 받을 곳이 없으므로 팝업도 닫는다
window.addEventListener('pagehide', closeAllPopups)

/** 외부 사이트를 새 창으로 연다. 외부 사이트가 우리 화면을 조작할 수 없게 noopener 로 열어서 통신은 불가 */
export function openExternal(url, size = {}) {
  window.open(url, '_blank', `${buildFeatures(size)},noopener`)
}

/* ------------------------------------------------------------------ */
/* 팝업 창                                                              */
/* ------------------------------------------------------------------ */

/** 현재 창이 usePopup 으로 열린 팝업인지 (다른 사이트가 연 창은 제외) */
export function isOpenedAsPopup() {
  return window.name.startsWith(`${SOURCE}_`) && !!window.opener && !window.opener.closed
}

/** 부모의 handlers[type] 실행. 부모가 없으면 false */
export function sendToOpener(type, payload) {
  if (!isOpenedAsPopup()) return false
  post(window.opener, type, payload)
  return true
}

/** 결과를 부모에게 보내고 닫는다. 인자가 없으면 결과 없이 닫기. 팝업의 닫기 버튼은 항상 이 함수를 사용한다 */
export function closeSelf(result) {
  try {
    sendToOpener(CLOSE, result)
  } catch (e) {
    alert(e.message) // 창이 닫히면 콘솔도 사라지므로 alert 로 알린다
    sendToOpener(CLOSE) // 결과는 못 보내도 닫힘은 알린다
  }
  window.close()
}

/** (usePopupData 전용) 부모에게 data 를 요청하고 받는다. 해제 함수를 돌려준다 */
export function subscribeOpenerData(onData) {
  const listener = (event) => {
    if (isPopupMessage(event, window.opener) && event.data.type === INIT) onData(event.data.payload)
  }
  window.addEventListener('message', listener)
  sendToOpener(READY)
  return () => window.removeEventListener('message', listener)
}
