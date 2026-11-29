import { useEffect, useState } from 'react'
import { subscribeOpenerData } from './popup'

/** (팝업) 부모가 넘긴 data. received 는 data 를 받았는지 (부모 없이 직접 열면 계속 false) */
export function usePopupData() {
  const [state, setState] = useState({ data: undefined, received: false })
  useEffect(() => subscribeOpenerData((data) => setState({ data, received: true })), [])
  return state
}
