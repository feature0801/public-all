import { useState } from 'react'
import { formatNumber, parseNumber } from '@/shared/lib/format'
import { closeSelf, isOpenedAsPopup, usePopupData } from '@/shared/lib/popup'
import { FieldError } from '@/shared/ui/search-form'
import { getDefaultQtys, hasError, validatePurchaseRequest } from '../model/purchaseRequestForm'

/** 발주 요청 팝업 — 부모 그리드에서 선택한 품목을 받아 수량을 입력하고 결과를 돌려준다. data 는 purchaseRequestContract 참고 */
export function PurchaseRequestPopup() {
  const { data, received } = usePopupData()

  return (
    <div>
      <h1 className="popup-title">발주 요청</h1>
      {!isOpenedAsPopup() && (
        <p className="warn">부모 창 없이 직접 열린 페이지입니다. 데이터 수신/결과 전달이 되지 않습니다.</p>
      )}
      {/* 부모 data 를 받은 뒤에 입력 폼을 그려서, 받은 값으로 초기값을 만든다 */}
      {received && <PurchaseRequestForm items={data.items} />}
    </div>
  )
}

function PurchaseRequestForm({ items }) {
  const [reason, setReason] = useState('')
  const [qtys, setQtys] = useState(() => getDefaultQtys(items))
  // 처음에는 요청 버튼을 눌렀을 때만 검사하고, 그 뒤에는 입력할 때마다 다시 검사한다
  const [submitted, setSubmitted] = useState(false)
  const errors = validatePurchaseRequest({ reason, qtys })

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (hasError(errors)) return

    closeSelf({
      reason: reason.trim(),
      lines: items.map(({ itemCd, itemNm }) => ({ itemCd, itemNm, qty: qtys[itemCd] })),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <table className="table">
        <thead>
          <tr>
            <th>품목코드</th>
            <th>품목명</th>
            <th>현재재고</th>
            <th>안전재고</th>
            <th style={{ textAlign: 'right' }}>요청수량 *</th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ itemCd, itemNm, stockQty, safeQty }) => {
            const error = submitted ? errors.qtys[itemCd] : undefined
            return (
              <tr key={itemCd}>
                <td>{itemCd}</td>
                <td>{itemNm}</td>
                <td>{formatNumber(stockQty)}</td>
                <td>{formatNumber(safeQty)}</td>
                <td>
                  <input
                    className={`input num ${error ? 'invalid' : ''}`}
                    aria-label={`${itemNm} 요청수량`}
                    inputMode="numeric"
                    value={formatNumber(qtys[itemCd])}
                    onChange={(e) => {
                      const qty = parseNumber(e.target.value)
                      setQtys((prev) => ({ ...prev, [itemCd]: qty }))
                    }}
                  />
                  <FieldError message={error} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <label htmlFor="reason" style={{ display: 'block', marginTop: 12 }}>
        요청 사유 *
      </label>
      <input
        id="reason"
        className={`input ${submitted && errors.reason ? 'invalid' : ''}`}
        maxLength={100}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <FieldError message={submitted ? errors.reason : undefined} />

      <div className="popup-footer">
        <button type="submit">요청</button>{' '}
        <button type="button" className="secondary" onClick={() => closeSelf()}>
          닫기
        </button>
      </div>
    </form>
  )
}
