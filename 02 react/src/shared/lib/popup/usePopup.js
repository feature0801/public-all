import { useCallback, useEffect, useId, useRef } from 'react'
import { openPopup } from './popup'

/**
 * (부모) 팝업을 연다. 화면을 떠나면 팝업도 닫힌다.
 *
 * config
 * - url : 팝업 URL
 * - name : 창 이름. 같은 name 이면 같은 창을 쓴다. 생략하면 usePopup 마다 다른 창
 * - width, height, position : 기본 600, 500, 'center' (popup.js 참고)
 * - handlers : 팝업이 sendToOpener(type, payload) 로 호출할 함수. { [type]: (payload) => {} }
 *
 * @example
 * const popup = usePopup({ url: '/popup/guide', width: 480, height: 600 })
 * const result = await popup.open({ message }) // closeSelf(result) 의 값. 결과 없이 닫히거나 차단되면 null
 */
export function usePopup(config) {
  const id = useId()
  const popupRef = useRef(null)

  // 팝업을 연 뒤에도 최신 handlers 가 실행되게 한다
  const configRef = useRef(config)
  useEffect(() => {
    configRef.current = config
  })

  const open = useCallback(
    (data) => {
      const { url, name = id, width, height, position } = configRef.current
      const onMessage = (type, payload) => {
        const handler = configRef.current.handlers?.[type]
        if (handler) handler(payload)
        else console.warn(`[popup] 등록되지 않은 handler: ${type}`)
      }
      const popup = openPopup(url, name, { data, onMessage, width, height, position })
      if (!popup) return Promise.resolve(null)
      popupRef.current = popup
      return popup.result
    },
    [id],
  )

  const close = useCallback(() => popupRef.current?.close(), [])

  useEffect(() => close, [close])

  return { open, close }
}
