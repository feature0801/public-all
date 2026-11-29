import { useState } from 'react'
import { usePopup } from '@/shared/lib/popup'

// 화면에 보여줄 코드 (아래 실제 코드와 같은 내용)
const CODE = {
  ready: `const popup = usePopup({ url: '/popup/guide', width: 480, height: 560 })`,
  open: `// 부모
popup.open()`,
  data: `// 부모
popup.open({ message })

// 팝업
const { data } = usePopupData()   // data.message`,
  result: `// 부모
const result = await popup.open()   // 결과 없이 닫으면 null

// 팝업
closeSelf({ text })                 // 결과 보내고 닫기
closeSelf()                         // 그냥 닫기`,
  handler: `// 부모
const popup = usePopup({
  url: '/popup/guide',
  handlers: { add: (text) => setItems((prev) => [...prev, text]) },
})

// 팝업
sendToOpener('add', text)           // 팝업은 열린 채로 부모의 add 실행`,
  close: `// 부모
popup.close()`,
}

/** 팝업 사용법 안내 — 팝업 쪽 코드는 pages/popup-guide-popup */
export function PopupGuidePage() {
  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------
  const [message, setMessage] = useState('안녕하세요')
  const [resultText, setResultText] = useState('-')
  const [items, setItems] = useState([])

  // ----------------------------------------------------------
  // HOOK
  // ----------------------------------------------------------
  const popup = usePopup({
    url: '/popup/guide',
    width: 480,
    height: 560,
    handlers: { add: (text) => setItems((prev) => [...prev, text]) },
  })

  // ----------------------------------------------------------
  // Function Event
  // ----------------------------------------------------------
  const handleOpenForResult = async () => {
    setResultText('팝업에서 닫기를 기다리는 중...')
    const result = await popup.open()
    setResultText(result ? `받은 결과: ${result.text}` : '결과 없이 닫힘 (null)')
  }

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------
  return (
    <section>
      <h1>팝업 사용법</h1>
      <p className="desc">위에서부터 순서대로 버튼을 눌러 보세요. 팝업은 모두 같은 화면(/popup/guide)입니다.</p>

      <div className="card">
        <h2>준비. 팝업 등록하기</h2>
        <p className="desc">부모 화면에 한 번 적어 두고, 아래의 모든 예제에서 사용합니다.</p>
        <pre className="code">{CODE.ready}</pre>
      </div>

      <div className="card">
        <h2>1. 열기</h2>
        <pre className="code">{CODE.open}</pre>
        <div className="result">
          <button onClick={() => popup.open()}>팝업 열기</button>
        </div>
      </div>

      <div className="card">
        <h2>2. 데이터를 넘기며 열기</h2>
        <p className="desc">입력한 값이 팝업의 &quot;받은 데이터&quot;에 표시됩니다.</p>
        <pre className="code">{CODE.data}</pre>
        <div className="result form-row">
          <input
            className="input inline"
            aria-label="팝업에 넘길 값"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button onClick={() => popup.open({ message })}>데이터 넘기며 열기</button>
        </div>
      </div>

      <div className="card">
        <h2>3. 결과 받기</h2>
        <p className="desc">
          팝업에서 [결과 보내고 닫기] 또는 [그냥 닫기]를 눌러 보세요. 브라우저의 X로 닫으면 부모는 알 수 없어 계속 기다립니다.
        </p>
        <pre className="code">{CODE.result}</pre>
        <div className="result">
          <button onClick={handleOpenForResult}>결과 받는 팝업 열기</button>
          <p>{resultText}</p>
        </div>
      </div>

      <div className="card">
        <h2>4. 팝업을 열어 둔 채 부모 함수 실행하기</h2>
        <p className="desc">팝업에서 [부모 함수 실행]을 여러 번 눌러 보세요. 팝업은 닫히지 않고 아래에 값이 쌓입니다.</p>
        <pre className="code">{CODE.handler}</pre>
        <div className="result">
          <button onClick={() => popup.open()}>팝업 열기</button>
          <p>추가된 값: {items.length > 0 ? items.join(', ') : '-'}</p>
        </div>
      </div>

      <div className="card">
        <h2>5. 부모에서 닫기</h2>
        <p className="desc">팝업을 연 상태에서 눌러 보세요. 다른 화면으로 이동해도 팝업은 자동으로 닫힙니다.</p>
        <pre className="code">{CODE.close}</pre>
        <div className="result">
          <button onClick={popup.close}>팝업 닫기</button>
        </div>
      </div>
    </section>
  )
}
