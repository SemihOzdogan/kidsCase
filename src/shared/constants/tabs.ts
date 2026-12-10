export type TabRoute = 'Home' | 'Cards' | 'History';

export const TAB_ITEMS: { route: TabRoute; labelKey: string }[] = [
  { route: 'Home', labelKey: 'tabs.home' },
  { route: 'Cards', labelKey: 'tabs.cards' },
  { route: 'History', labelKey: 'tabs.history' },
];
