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
};

export type ChildrenActions = {
  setFamilyScenario: (scenario: FamilyScenario) => void;
  resetChildrenState: () => void;
  registerChild: (candidateId: string) => RegisteredChild | null;
  getChildrenData: () => ChildrenData;
  getFamilyScenario: () => FamilyScenario;
};

export type ChildrenStore = ChildrenState & ChildrenActions;

export type { CandidateChild, ChildrenData, FamilyScenario, RegisteredChild };
