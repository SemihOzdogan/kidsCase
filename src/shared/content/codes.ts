/** Stable content codes — mock/API contract. Display copy lives in i18n. */

export const QUICK_ACTION_CODES = [
  'LOAD',
  'SEND',
  'REQUEST',
  'PAY',
] as const;
export type QuickActionCode = (typeof QUICK_ACTION_CODES)[number];

export const FILTER_TYPE_CODES = [
  'ALL',
  'OUTGOING',
  'INCOMING',
  'BANK_TOPUP',
  'CARD_TOPUP',
  'CREDIT_TOPUP',
  'BANK_WITHDRAW',
  'EXPENSE',
  'INCOME',
  'PENDING_APPROVAL',
] as const;
export type FilterTypeCode = (typeof FILTER_TYPE_CODES)[number];

export const CATEGORY_CODES = [
  'OUTGOING',
  'INCOMING',
  'BANK_TOPUP',
  'CARD_TOPUP',
  'CREDIT_TOPUP',
  'BANK_WITHDRAW',
  'CARD_SPEND',
  'FAST_OUT',
  'DIGITAL_ENTERTAINMENT',
  'EDUCATION',
  'ALLOWANCE',
  'FOOD',
  'TRANSPORT',
  'MARKET',
  'CASH_WITHDRAW',
  'FAST_OUT_TYPE',
] as const;
export type CategoryCode = (typeof CATEGORY_CODES)[number];

export const ACTION_KEYS = [
  'transactions',
  'permissions',
  'physical',
  'virtual',
  'send_money',
] as const;
export type ActionKey = (typeof ACTION_KEYS)[number];

export const PROMO_IDS = ['promo_1', 'promo_2', 'promo_3'] as const;
export type PromoId = (typeof PROMO_IDS)[number];
