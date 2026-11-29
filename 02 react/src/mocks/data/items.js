import dayjs from 'dayjs'

const NAMES = ['노트북', '모니터', '사무용 의자', 'A4 용지', '프린터 토너', '네트워크 스위치', '책상', '복합기']
const TYPES = ['RAW', 'PRODUCT', 'GOODS']
const UNITS = ['EA', 'BOX', 'KG']

export const ITEMS = Array.from({ length: 120 }, (_, i) => ({
  itemCd: `ITM${String(i + 1).padStart(4, '0')}`,
  itemNm: `${NAMES[i % NAMES.length]} ${i + 1}호`,
  itemTypeCd: TYPES[i % TYPES.length],
  unitCd: UNITS[i % UNITS.length],
  stockQty: (i * 37) % 200,
  safeQty: 50 + (i % 4) * 10,
  lastInDt: dayjs().subtract((i * 7) % 150, 'day').format('YYYYMMDD'),
  useYn: i % 10 === 9 ? 'N' : 'Y',
}))
