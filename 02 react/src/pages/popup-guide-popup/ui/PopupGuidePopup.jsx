import { useState } from 'react'
import { closeSelf, sendToOpener, usePopupData } from '@/shared/lib/popup'

/** 팝업 사용법 안내의 팝업 화면 — 부모 쪽 코드는 pages/popup-guide */
export function PopupGuidePopup() {
  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------
  const [text, setText] = useState('사과')

  // ----------------------------------------------------------
  // HOOK
  // ----------------------------------------------------------
  const { data } = usePopupData()

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------
  return (
    <div>
      <h1 className="popup-title">팝업 화면</h1>

      <h2>받은 데이터</h2>
      <div className="result">{data?.message ?? '없음'}</div>

      <h2>부모에게 보낼 값</h2>
      <input
        className="input"
        aria-label="부모에게 보낼 값"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="btn-row">
        <button onClick={() => closeSelf({ text })}>결과 보내고 닫기</button>
        <button onClick={() => sendToOpener('add', text)}>부모 함수 실행</button>
        <button className="secondary" onClick={() => closeSelf()}>
          그냥 닫기
        </button>
      </div>
    </div>
  )
}
