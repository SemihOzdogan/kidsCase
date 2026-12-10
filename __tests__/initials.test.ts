import { getNameInitials } from '@/shared/utils/initials';

describe('getNameInitials', () => {
  it('uses first and last name letters', () => {
    expect(getNameInitials('Can Yılmaz')).toBe('CY');
    expect(getNameInitials('Zeynep Nazlıcan İdil Yılmaz')).toBe('ZY');
    expect(getNameInitials('Ahmet Yılmaz')).toBe('AY');
  });

  it('handles single names', () => {
    expect(getNameInitials('Can')).toBe('CA');
  });
});
