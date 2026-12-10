import type {
  CandidateChild,
  ChildrenData,
  FamilyScenario,
  RegisteredChild,
} from '../../services/types';

export type ChildrenState = {
  scenarioOverride: FamilyScenario | null;
  /** When true, JSON `registeredChildren` are included in the live family list. */
  seedFromJson: boolean;
  sessionAdditions: RegisteredChild[];
  /** Per-member overlays (closed / reopened account state). */
  memberOverrides: Record<string, RegisteredChild>;
  /** Soft-deleted members — hidden from family list permanently. */
  removedChildIds: string[];
};

export type ChildrenActions = {
  setFamilyScenario: (scenario: FamilyScenario) => void;
  resetChildrenState: () => void;
  registerChild: (candidateId: string) => RegisteredChild | null;
  closeChildAccount: (childId: string) => RegisteredChild | null;
  reopenChildAccount: (childId: string) => RegisteredChild | null;
  removeChild: (childId: string) => RegisteredChild | null;
  getChildrenData: () => ChildrenData;
  getFamilyScenario: () => FamilyScenario;
};

export type ChildrenStore = ChildrenState & ChildrenActions;

export type { CandidateChild, ChildrenData, FamilyScenario, RegisteredChild };
