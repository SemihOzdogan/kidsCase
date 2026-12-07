export type TabRoute = 'Home' | 'Cards' | 'History';

export const TAB_ITEMS: { route: TabRoute; label: string }[] = [
  { route: 'Home', label: 'Hesaplarım' },
  { route: 'Cards', label: 'Kartlarım' },
  { route: 'History', label: 'İşlemler' },
];
