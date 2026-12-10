import type { TFunction } from 'i18next';
import * as Yup from 'yup';

export interface AddChildFormValues {
  gsm: string;
  tckn: string;
}

export interface AddChildSchemaOptions {
  nationalLength: number;
  useTrMask?: boolean;
  t: TFunction;
}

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

export function isValidTrGsm(value: string): boolean {
  if (!/^\d{10}$/.test(value)) {
    return false;
  }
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
