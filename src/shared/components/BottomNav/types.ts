import type { TabRoute } from '@/shared/constants/tabs';

export interface BottomNavProps {
  active: TabRoute;
  onNavigate: (route: TabRoute) => void;
}
