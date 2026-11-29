/**
 * 검색조건 검증 공통
 *
 * 원칙
 * - "화면 값(form value)" 을 검증한다. API 형식 변환은 params.js / 페이지의 toParams 에서.
 * - check* 함수는 오류가 있으면 메시지, 없으면 undefined 를 반환한다
 * - 페이지의 validate(values) 는 { 필드명: 메시지 } 를 반환한다 (useSearchForm 의 validate 옵션)
 * - 메시지는 MSG 에서 만들어 문구를 통일한다
 */
import dayjs from 'dayjs'

/* ------------------------------------------------------------------ */
/* 메시지                                                              */
/* ------------------------------------------------------------------ */

export const MSG = {
  required: (label) => `${label}을(를) 입력해주세요.`,
  select: (label) => `${label}을(를) 선택해주세요.`,
  minLength: (label, n) => `${label}은(는) ${n}자 이상 입력해주세요.`,
  maxLength: (label, n) => `${label}은(는) ${n}자 이하로 입력해주세요.`,
  format: (label) => `${label} 형식이 올바르지 않습니다.`,
  invalidDate: (label) => `${label}이(가) 올바른 날짜가 아닙니다.`,
  dateOrder: (label) => `${label}의 시작일이 종료일보다 늦습니다.`,
  dateMaxRange: (label, months) => `${label}은(는) 최대 ${months}개월까지 조회할 수 있습니다.`,
  numberOrder: (label) => `${label}의 최소값이 최대값보다 큽니다.`,
  min: (label, n) => `${label}은(는) ${n.toLocaleString()} 이상이어야 합니다.`,
  max: (label, n) => `${label}은(는) ${n.toLocaleString()} 이하여야 합니다.`,
}

/* ------------------------------------------------------------------ */
/* 단일 필드                                                            */
/* ------------------------------------------------------------------ */

/**
 * checkText 옵션
 * - label
 * - required
 * - min
 * - max
 * - pattern : 허용 패턴 (값이 있을 때만 검사)
 * - patternMessage
 */

/** 텍스트. 앞뒤 공백은 제거한 값으로 검사 */
export function checkText(value, { label, required, min, max, pattern, patternMessage }) {
  const v = value.trim()
  if (v === '') return required ? MSG.required(label) : undefined
  if (min !== undefined && v.length < min) return MSG.minLength(label, min)
  if (max !== undefined && v.length > max) return MSG.maxLength(label, max)
  if (pattern && !pattern.test(v)) return patternMessage ?? MSG.format(label)
  return undefined
}

/** 'YYYY-MM-DD' 문자열 날짜 */
export function checkDate(value, { label, required }) {
  if (value === '') return required ? MSG.select(label) : undefined
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !dayjs(value).isValid()) return MSG.invalidDate(label)
  return undefined
}

/** 숫자 (null = 미입력) */
export function checkNumber(value, { label, required, min, max }) {
  if (value === null) return required ? MSG.required(label) : undefined
  if (min !== undefined && value < min) return MSG.min(label, min)
  if (max !== undefined && value > max) return MSG.max(label, max)
  return undefined
}

/* ------------------------------------------------------------------ */
/* 여러 필드 간 규칙                                                     */
/* ------------------------------------------------------------------ */

/**
 * checkDateRange 옵션
 * - label
 * - required
 * - maxMonths : 최대 조회 기간 (개월)
 */

/** 기간: 필수, 날짜 형식, 시작 ≤ 종료, 최대 기간. { from, to } 로 각 필드의 메시지를 반환 */
export function checkDateRange(from, to, { label, required, maxMonths }) {
  const fromError = checkDate(from, { label: `${label} 시작일`, required })
  const toError = checkDate(to, { label: `${label} 종료일`, required })
  if (fromError || toError || !from || !to) return { from: fromError, to: toError }

  if (dayjs(from).isAfter(dayjs(to))) return { to: MSG.dateOrder(label) }
  if (maxMonths && dayjs(to).isAfter(dayjs(from).add(maxMonths, 'month'))) {
    return { to: MSG.dateMaxRange(label, maxMonths) }
  }
  return {}
}

/** 숫자 범위: 최소 ≤ 최대 */
export function checkNumberRange(min, max, { label }) {
  return min !== null && max !== null && min > max ? MSG.numberOrder(label) : undefined
}
