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
  ChildDetail: { childId: string };
  ChildTransactions: { childId: string };
  Permissions: { childId: string };
};
