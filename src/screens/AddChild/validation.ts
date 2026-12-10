import type { TFunction } from 'i18next';
import * as Yup from 'yup';

export interface AddChildFormValues {
  gsm: string;
  tckn: string;
}

export interface AddChildSchemaOptions {
  nationalLength: number;
  /** Apply Turkish mobile (cep) rules when true. */
  useTrMask?: boolean;
  t: TFunction;
}

/**
 * TC Kimlik No doğrulama kuralları:
 * - 11 haneli olmalı
 * - İlk hane 0 olamaz
 * - 10. hane = ((1+3+5+7+9. haneler toplamı) * 7 - (2+4+6+8. haneler toplamı)) mod 10
 * - 11. hane = (ilk 10 hanenin toplamı) mod 10
 */
export function isValidTckn(value: string): boolean {
  if (!/^[1-9]\d{10}$/.test(value)) {
    return false;
  }

  const digits = value.split('').map(Number);
  const oddSum =
    digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const evenSum = digits[1] + digits[3] + digits[5] + digits[7];

  const tenth = (((oddSum * 7 - evenSum) % 10) + 10) % 10;
  if (tenth !== digits[9]) {
    return false;
  }

  const eleventh = (oddSum + evenSum + digits[9]) % 10;
  return eleventh === digits[10];
}

/**
 * Türkiye cep (GSM) numarası kuralları (ülke kodu hariç):
 * - 10 haneli olmalı
 * - Yalnızca rakam
 * - 5 ile başlamalı (cep hattı)
 * - İkinci hane 0–5 aralığında olmalı (geçerli operatör önekleri)
 * - Geçerli önek: 50x, 51x, 52x, 53x, 54x, 55x
 */
export function isValidTrGsm(value: string): boolean {
  if (!/^\d{10}$/.test(value)) {
    return false;
  }
  // 5 + (0-5) + 8 digit → Türk cep operatör aralığı
  return /^5[0-5]\d{8}$/.test(value);
}

export function createAddChildSchema(options: AddChildSchemaOptions) {
  const { nationalLength, useTrMask = false, t } = options;

  let gsm = Yup.string()
    .required(t('addChild.validation.gsmRequired'))
    .matches(/^\d+$/, t('addChild.validation.gsmDigits'))
    .length(
      nationalLength,
      t('addChild.validation.gsmLength', { count: nationalLength }),
    );

  if (useTrMask) {
    gsm = gsm.test(
      'tr-mobile',
      t('addChild.validation.gsmInvalid'),
      value => (value ? isValidTrGsm(value) : false),
    );
  }

  return Yup.object({
    gsm,
    tckn: Yup.string()
      .required(t('addChild.validation.tcknRequired'))
      .matches(/^\d+$/, t('addChild.validation.tcknDigits'))
      .length(11, t('addChild.validation.tcknLength'))
      .test(
        'tckn-algorithm',
        t('addChild.validation.tcknInvalid'),
        value => (value ? isValidTckn(value) : false),
      ),
  });
}

export const ADD_CHILD_INITIAL_VALUES: AddChildFormValues = {
  gsm: '',
  tckn: '',
};
