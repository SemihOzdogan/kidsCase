import type {
  CandidateChild,
  ChildrenData,
  FamilyScenario,
  RegisteredChild,
} from '@/shared/services/types';

export interface ChildrenState {
  scenarioOverride: FamilyScenario | null;
  seedFromJson: boolean;
  sessionAdditions: RegisteredChild[];
  memberOverrides: Record<string, RegisteredChild>;
  removedChildIds: string[];
}

export interface ChildrenActions {
  setFamilyScenario: (scenario: FamilyScenario) => void;
  resetChildrenState: () => void;
  registerChild: (candidateId: string) => RegisteredChild | null;
  closeChildAccount: (childId: string) => RegisteredChild | null;
  reopenChildAccount: (childId: string) => RegisteredChild | null;
  removeChild: (childId: string) => RegisteredChild | null;
  getChildrenData: () => ChildrenData;
  getFamilyScenario: () => FamilyScenario;
}

export type ChildrenStore = ChildrenState & ChildrenActions;

export type { CandidateChild, ChildrenData, FamilyScenario, RegisteredChild };
