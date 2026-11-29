/**
 * AG Grid 공통 래퍼
 * - 모듈 등록, 테마, 한글 문구, 기본 컬럼 옵션을 한 곳에서 관리
 * - serverSort: 정렬 클릭 시 그리드가 직접 정렬하지 않고 onSortChange('field,asc') 로 알려줌 → API 재조회
 */
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import { useEffect, useMemo, useRef } from 'react'
import { getCodeSource } from '@/shared/lib/code-source'

ModuleRegistry.registerModules([AllCommunityModule])

const appTheme = themeQuartz.withParams({
  fontSize: 13,
  headerFontSize: 13,
  rowHeight: 34,
  headerHeight: 36,
  spacing: 6,
  accentColor: '#2f6feb',
  wrapperBorderRadius: 6,
})

const LOCALE_KO = {
  noRowsToShow: '조회된 데이터가 없습니다.',
  loadingOoo: '조회 중...',
  page: '페이지',
  of: '/',
  to: '~',
}

/** 행 선택: 체크박스와 행 클릭 모두 가능, 클릭할 때마다 선택/해제 */
const ROW_SELECTION = { mode: 'multiRow', enableClickSelection: true, enableSelectionWithoutKeys: true }

/** 서버 정렬일 때: 그리드는 받은 순서를 그대로 유지 (정렬 아이콘만 표시) */
const keepOrder = () => 0

/**
 * AppGrid props
 * - height : 그리드 높이 (기본 480)
 * - serverSort : true 면 정렬을 서버에 위임
 * - onSortChange : serverSort 일 때 정렬 변경 콜백 ('field,asc' | undefined)
 * - rowKey : 행을 구분하는 필드명 (예: 'itemCd')
 * - selectable : true 면 행 선택 (체크박스 또는 행 클릭, 여러 건)
 * - onSelectionChange : 선택이 바뀌면 선택된 행 데이터 목록으로 호출. 조회/페이지 이동으로 목록이 바뀌면 선택은 초기화된다
 */

export function AppGrid({
  height = 480,
  serverSort,
  onSortChange,
  rowKey,
  selectable,
  onSelectionChange,
  defaultColDef,
  ...rest
}) {
  const gridRef = useRef(null)

  // 코드 데이터가 나중에 로드되면 코드명 컬럼(col.code)이 갱신되도록 셀 다시 그리기
  useEffect(() => getCodeSource().subscribe(() => gridRef.current?.api?.refreshCells({ force: true })), [])

  // 목록이 바뀌면 화면에 없는 행이 선택된 채로 남지 않도록 선택을 초기화
  useEffect(() => {
    if (selectable) gridRef.current?.api?.deselectAll()
  }, [selectable, rest.rowData])

  const mergedColDef = useMemo(
    () => ({
      sortable: true,
      resizable: true,
      suppressHeaderMenuButton: true,
      ...(serverSort ? { comparator: keepOrder } : {}),
      ...defaultColDef,
    }),
    [defaultColDef, serverSort],
  )

  const handleSortChanged = (e) => {
    rest.onSortChanged?.(e)
    if (!serverSort || !onSortChange) return
    const sorted = e.api.getColumnState().find((c) => c.sort)
    onSortChange(sorted ? `${sorted.colId},${sorted.sort}` : undefined)
  }

  return (
    <div style={{ height }}>
      <AgGridReact
        ref={gridRef}
        theme={appTheme}
        localeText={LOCALE_KO}
        suppressMultiSort
        getRowId={rowKey ? (p) => String(p.data[rowKey]) : undefined}
        rowSelection={selectable ? ROW_SELECTION : undefined}
        onSelectionChanged={(e) => onSelectionChange?.(e.api.getSelectedRows())}
        {...rest}
        defaultColDef={mergedColDef}
        onSortChanged={handleSortChanged}
      />
    </div>
  )
}
