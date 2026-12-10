export {
  canAddMoreChildren,
  closeChildAccount,
  getAvailableToAddChildren,
  getChildAccountCloseBlockReason,
  getChildById,
  getChildDetailMeta,
  getFamilyScenario,
  getParentDetailMeta,
  getParentInfo,
  getRegisteredChildren,
  getRemovedChildren,
  hasRegisteredChildren,
  registerChild,
  registerChildren,
  removeChild,
  reopenChildAccount,
  verifyFamilyMember,
} from '@/shared/services';
export type {
  CloseChildAccountBlockedReason,
  CloseChildAccountResult,
  RemoveChildResult,
} from '@/shared/services';
