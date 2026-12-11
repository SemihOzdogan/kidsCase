export type KidsStackParamList = {
  Home: undefined;
  Cards: undefined;
  History: undefined;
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
