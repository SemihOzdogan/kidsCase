import { isValidTrGsm } from '@/domains/family/screens/AddChild/validation';

describe('isValidTrGsm', () => {
  test('accepts valid Turkish mobile numbers', () => {
    expect(isValidTrGsm('5551112233')).toBe(true);
    expect(isValidTrGsm('5321234567')).toBe(true);
    expect(isValidTrGsm('5051234567')).toBe(true);
    expect(isValidTrGsm('5419876543')).toBe(true);
  });

  test('rejects landline-like, wrong length, and non-mobile prefixes', () => {
    expect(isValidTrGsm('')).toBe(false);
    expect(isValidTrGsm('555')).toBe(false);
    expect(isValidTrGsm('4551112233')).toBe(false);
    expect(isValidTrGsm('2121234567')).toBe(false);
    expect(isValidTrGsm('5601234567')).toBe(false);
    expect(isValidTrGsm('555111223')).toBe(false);
    expect(isValidTrGsm('55511122330')).toBe(false);
  });
});
