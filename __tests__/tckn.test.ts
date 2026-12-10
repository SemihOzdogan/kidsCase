import { isValidTckn } from '@/domains/family/screens/AddChild/validation';

describe('isValidTckn', () => {
  test('accepts algorithm-valid numbers', () => {
    expect(isValidTckn('78901234510')).toBe(true);
    expect(isValidTckn('32109876590')).toBe(true);
    expect(isValidTckn('65432109820')).toBe(true);
    expect(isValidTckn('11111111110')).toBe(true);
  });

  test('rejects invalid length, leading zero, and checksum failures', () => {
    expect(isValidTckn('')).toBe(false);
    expect(isValidTckn('123')).toBe(false);
    expect(isValidTckn('01234567890')).toBe(false);
    expect(isValidTckn('78901234512')).toBe(false);
    expect(isValidTckn('11111111111')).toBe(false);
    expect(isValidTckn('abcdefghijk')).toBe(false);
  });
});
