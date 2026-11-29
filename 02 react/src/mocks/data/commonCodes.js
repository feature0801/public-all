const code = (groupCode, code, name, sortOrder, useYn = 'Y') => ({
  groupCode,
  code,
  name,
  sortOrder,
  useYn,
})

/** 더미 공통코드 테이블 (실제로는 DB 의 공통코드 테이블) */
export const COMMON_CODE_TABLE = [
  code('USER_STATUS', 'ACTIVE', '활성', 1),
  code('USER_STATUS', 'DORMANT', '휴면', 2),
  code('USER_STATUS', 'LOCKED', '잠금', 3),
  code('USER_STATUS', 'WITHDRAWN', '탈퇴', 4, 'N'),

  code('DEPT', 'D100', '개발팀', 1),
  code('DEPT', 'D200', '기획팀', 2),
  code('DEPT', 'D300', '디자인팀', 3),
  code('DEPT', 'D400', '영업팀', 4),
  code('DEPT', 'D500', '인사팀', 5),
  code('DEPT', 'D900', '구 TF팀', 9, 'N'),

  code('GENDER', 'M', '남성', 1),
  code('GENDER', 'F', '여성', 2),

  code('ITEM_TYPE', 'RAW', '원자재', 1),
  code('ITEM_TYPE', 'PRODUCT', '완제품', 2),
  code('ITEM_TYPE', 'GOODS', '상품', 3),
  code('ITEM_TYPE', 'SERVICE', '용역', 4),

  code('ITEM_UNIT', 'EA', '개', 1),
  code('ITEM_UNIT', 'BOX', '박스', 2),
  code('ITEM_UNIT', 'KG', 'kg', 3),
]
