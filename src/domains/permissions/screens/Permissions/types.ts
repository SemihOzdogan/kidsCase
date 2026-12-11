import type {
  PermissionSegmentTab,
  SubjectPermissions,
} from '@/shared/services';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';
import type {
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';

export type TabId = PermissionSegmentTab['id'];

export interface PermissionItem {
  id: string;
  title: string;
  description?: string;
  isEnabled: boolean;
  dependsOn?: string;
  limitLabel?: string;
  limitValue?: string;
  requiresConfirmationOnEnable?: boolean;
  confirmationWarning?: string;
  requiresConfirmationOnDisable?: boolean;
  confirmationWarningOnDisable?: string;
}

export interface CardSummary {
  cardId: string;
  cardName: string;
  maskedNumber: string;
  formattedAmount?: string;
  activePermissionId?: string;
}

export interface SpendingLimit {
  id: string;
  limitLabel: string;
  limitValue?: string;
}

export interface MasterToggle {
  id: string;
  title: string;
  description?: string;
  isEnabled: boolean;
}

export type PermissionsTabNode = SubjectPermissions['tabs'][number];

export interface PermissionsTabProps {
  tab: PermissionsTabNode;
  enabledMap: Record<string, boolean>;
  committedEnabled: Record<string, boolean>;
  limits: Record<string, string>;
  defaultMonthlyLimit: string;
  saving: boolean;
  onToggle: (id: string, next: boolean) => void;
  onLimitChange: (id: string, value: string) => void;
}

export interface CardTabStyles {
  scroll: StyleProp<ViewStyle>;
  content: StyleProp<ViewStyle>;
  sectionLabel: StyleProp<TextStyle>;
  sectionSpaced: StyleProp<TextStyle>;
  group: StyleProp<ViewStyle>;
  cardSummary: StyleProp<ViewStyle>;
  cardThumb: StyleProp<ImageStyle>;
  cardSummaryMain: StyleProp<ViewStyle>;
  cardName: StyleProp<TextStyle>;
  cardMasked: StyleProp<TextStyle>;
  cardSummaryMeta: StyleProp<ViewStyle>;
  cardAmount: StyleProp<TextStyle>;
  statusBadge: StyleProp<ViewStyle>;
  statusBadgeActive: StyleProp<ViewStyle>;
  statusBadgePassive: StyleProp<ViewStyle>;
  statusBadgeText: StyleProp<TextStyle>;
  statusBadgeTextActive: StyleProp<TextStyle>;
  statusBadgeTextPassive: StyleProp<TextStyle>;
  spendingLimitWrap: StyleProp<ViewStyle>;
  spendingLimitCard: StyleProp<ViewStyle>;
  row: StyleProp<ViewStyle>;
  rowDivider: StyleProp<ViewStyle>;
  rowCopy: StyleProp<ViewStyle>;
  rowTitle: StyleProp<TextStyle>;
}

export interface CardSwitchColors {
  trackFalse: string;
  trackTrue: string;
  thumb: string;
  thumbOff: string;
}

export interface PermissionsSkeletonScreenProps {
  headerOffset: number;
}

export interface PermissionsSkeletonTabProps {
  tabId?: TabId;
}

export type PermissionsScreenProps = NativeStackScreenProps<KidsStackParamList, 'Permissions'>;

export interface CardPermissionsPanelProps extends PermissionsTabProps {
  cardThumb: ImageSourcePropType;
  fallbackSectionTitle: string;
  fallbackLimitSectionTitle: string;
  styles: CardTabStyles;
  switchColors: CardSwitchColors;
}
