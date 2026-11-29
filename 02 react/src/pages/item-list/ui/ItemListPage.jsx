/**
 * 표준 조회 화면 예시 — 새 조회 화면은 이 폴더 구성을 그대로 복사해서 시작한다.
 *
 * [검색조건] 검증(itemSearchForm) → 변환(itemSearchParams) → 조회(itemQueries)
 * [그리드]   컬럼(itemColumns), 서버 페이징/정렬, 행 선택
 * [팝업]     선택 검증(itemSelection) → 선택한 행을 팝업에 전달 → 결과 받기 (purchaseRequestContract)
 */
import {useState} from 'react'
import {CODE_GROUP, usePrefetchCommonCodes} from '@/domains/common-code'
import {itemQueries, PURCHASE_REQUEST_POPUP_URL} from '@/domains/item'
import {formatNumber} from '@/shared/lib/format'
import {usePopup} from '@/shared/lib/popup'
import {AppGrid} from '@/shared/ui/data-grid'
import {Pagination} from '@/shared/ui/pagination'
import {
	CheckboxField,
	DateRangeField,
	NumberRangeField,
	SearchForm,
	SearchItem,
	SelectField,
	TextField,
	useGridSearch,
	useSearchForm,
} from '@/shared/ui/search-form'
import {itemColumns} from '../model/itemColumns'
import {getItemSearchDefaults, USE_YN_OPTIONS, validateItemSearch} from '../model/itemSearchForm'
import {ITEM_SERVER_FIELD_MAP, toItemSearchParams} from '../model/itemSearchParams'
import {checkPurchaseSelection} from '../model/itemSelection'

export function ItemListPage() {
	// ----------------------------------------------------------
	// STATE
	// ----------------------------------------------------------
	const [selectedRows, setSelectedRows] = useState([])
	const [lastRequest, setLastRequest] = useState(null)

	// ----------------------------------------------------------
	// HOOK
	// ----------------------------------------------------------
	usePrefetchCommonCodes([CODE_GROUP.ITEM_TYPE, CODE_GROUP.ITEM_UNIT])
	const grid = useGridSearch(itemQueries.search, {pageSize: 20})
	const purchasePopup = usePopup({url: PURCHASE_REQUEST_POPUP_URL, width: 720, height: 600})
	const {form, submit, reset, searching} = useSearchForm({
		validate: validateItemSearch,
		defaultValues: getItemSearchDefaults(),
		toParams: toItemSearchParams,
		onSearch: (params) => grid.search(params),
		serverFieldMap: ITEM_SERVER_FIELD_MAP,
	})

	// ----------------------------------------------------------
	// VARIABLE
	// ----------------------------------------------------------

	// ----------------------------------------------------------
	// Function Event
	// ----------------------------------------------------------
	const handlePurchaseRequest = async () => {
		const message = checkPurchaseSelection(selectedRows)
		if (message) {
			alert(message)
			return
		}
		// 팝업의 closeSelf(request) 값. closeSelf() 로 닫거나 차단되면 null
		const request = await purchasePopup.open({items: selectedRows})
		// TODO: 실제 화면에서는 저장 API 호출 후 다시 조회한다 (샘플은 받은 결과만 표시)
		if (request) setLastRequest(request)
	}

	// ----------------------------------------------------------
	// Function Support
	// ----------------------------------------------------------

	// ----------------------------------------------------------
	// INIT
	// ----------------------------------------------------------

	// ----------------------------------------------------------
	// TRIGGER
	// ----------------------------------------------------------

	// ----------------------------------------------------------
	// ELEMENT
	// ----------------------------------------------------------
	const requestResult = lastRequest && (
		<div className="card">
			<h2>팝업에서 받은 결과</h2>
			<p>요청 사유: {lastRequest.reason}</p>
			<ul>
				{lastRequest.lines.map((line) => (
					<li key={line.itemCd}>
						{line.itemCd} {line.itemNm} — {formatNumber(line.qty)}
					</li>
				))}
			</ul>
		</div>
	)

	// ----------------------------------------------------------
	// PAGE
	// ----------------------------------------------------------
	return (
		<section>
			<h1>재고 조회 (표준 화면)</h1>
			<p className="desc">
				검색조건 검증 → 조회 → 행 선택 → 선택한 데이터를 팝업에 전달 → 팝업 결과 받기까지의 표준 예시입니다.
			</p>

			<SearchForm form={form} onSubmit={submit} onReset={reset} searching={searching}>
				<SearchItem label="최종입고일" required span={2} hint="최대 6개월">
					<DateRangeField fromName="fromDate" toName="toDate"/>
				</SearchItem>
				<SearchItem label="품목코드" htmlFor="itemCode">
					<TextField name="itemCode" upperCase maxLength={10} placeholder="3자 이상, 부분 일치"/>
				</SearchItem>
				<SearchItem label="품목명" htmlFor="itemName">
					<TextField name="itemName" maxLength={30} placeholder="2자 이상, 부분 일치"/>
				</SearchItem>
				<SearchItem label="품목구분" htmlFor="itemType">
					<SelectField name="itemType" codeGroup={CODE_GROUP.ITEM_TYPE} placeholder="전체"/>
				</SearchItem>
				<SearchItem label="거래여부" htmlFor="useYn">
					<SelectField name="useYn" options={USE_YN_OPTIONS} placeholder="전체"/>
				</SearchItem>
				<SearchItem label="재고수량" span={2}>
					<NumberRangeField minName="minQty" maxName="maxQty"/>
				</SearchItem>
				<SearchItem label="옵션">
					<CheckboxField name="belowSafeOnly" label="안전재고 미달만"/>
				</SearchItem>
			</SearchForm>

			<div className="grid-panel">
				{grid.error && <p className="status fail">{grid.error}</p>}
				<div className="btn-row">
					<button type="button" onClick={handlePurchaseRequest}>
						발주 요청
					</button>
					<span className="muted">선택 {formatNumber(selectedRows.length)}건</span>
				</div>
				<AppGrid
					rowData={grid.rows}
					columnDefs={itemColumns}
					rowKey="itemCd"
					loading={grid.loading}
					serverSort
					onSortChange={grid.changeSort}
					selectable
					onSelectionChange={setSelectedRows}
					height={420}
				/>
				<Pagination
					page={grid.paging.page}
					size={grid.paging.size}
					total={grid.total}
					onPageChange={grid.goPage}
					onSizeChange={grid.changeSize}
				/>
			</div>

			{requestResult}
		</section>
	)
}
