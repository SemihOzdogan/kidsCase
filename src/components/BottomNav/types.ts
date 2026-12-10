import type { TabRoute } from '@/constants/tabs';

export interface BottomNavProps {
  active: TabRoute;
  onNavigate: (route: TabRoute) => void;
}
