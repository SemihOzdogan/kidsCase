import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  Cards: undefined;
  History: undefined;
};

export type KidsStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Transactions: undefined;
  Detail: { transactionId: string };
  Notifications: undefined;
  Onboarding: undefined;
  FamilyList: undefined;
  AddChild: undefined;
  RemovedMembers: undefined;
  ChildDetail: { childId: string; childName?: string };
  ParentDetail: { parentName?: string };
  ChildTransactions: { childId: string; initialKind?: string };
  PendingApprovals: undefined;
  Permissions: { childId: string } | { parentId: string };
};
