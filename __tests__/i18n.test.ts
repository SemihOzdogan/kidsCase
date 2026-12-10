import i18n, { setAppLanguage } from '@/shared/i18n';

describe('i18n', () => {
  afterEach(async () => {
    await setAppLanguage('tr');
  });

  it('defaults to Turkish copy', () => {
    expect(i18n.t('tabs.home')).toBe('Hesaplarım');
    expect(i18n.t('receipt.title')).toBe('Dekont');
  });

  it('switches to English copy', async () => {
    await setAppLanguage('en');
    expect(i18n.t('tabs.home')).toBe('Accounts');
    expect(i18n.t('receipt.title')).toBe('Receipt');
  });
});
