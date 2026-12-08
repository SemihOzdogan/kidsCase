import childrenMock from '../../mock-data/children.json';
import { createAppStore } from '../_infra/createAppStore';
import type {
  CandidateChild,
  ChildrenData,
  ChildrenStore,
  FamilyScenario,
  RegisteredChild,
} from './types';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function dedupeById(children: RegisteredChild[]): RegisteredChild[] {
  const seen = new Set<string>();
  return children.filter(child => {
    if (seen.has(child.id)) {
      return false;
    }
    seen.add(child.id);
    return true;
  });
}

function buildAccountForCandidate(candidate: CandidateChild) {
  const suffix = candidate.id.replace(/\D/g, '').slice(-7).padStart(7, '0');
  return {
    accountNumber: `1042-${suffix}`,
    iban: `TR4400062001042${suffix}`,
    branchName: 'Kadıköy Şubesi',
    currency: 'TRY',
    balance: 0,
    formattedBalance: '0,00 TL',
    availableBalance: 0,
    blockedAmount: 0,
    card: {
      cardId: `crd_${suffix}`,
      maskedCardNumber: '5400 **** **** 0000',
      cardType: 'PREPAID_YOUTH',
      cardStatus: 'PENDING',
      dailyLimit: 500,
    },
  };
}

function buildChildrenData(state: {
  scenarioOverride: FamilyScenario | null;
  seedFromJson: boolean;
  sessionAdditions: RegisteredChild[];
}): ChildrenData {
  const base = clone(childrenMock);

  const effectiveScenario: FamilyScenario =
    state.scenarioOverride ??
    (state.sessionAdditions.length > 0 || state.seedFromJson
      ? 'WITH_CHILDREN'
      : 'NO_CHILDREN');

  const registeredChildren =
    effectiveScenario === 'NO_CHILDREN'
      ? []
      : dedupeById([
          ...(state.seedFromJson ? base.registeredChildren : []),
          ...state.sessionAdditions,
        ]);

  const registeredIds = new Set(registeredChildren.map(child => child.id));

  return {
    ...base,
    activeScenario: effectiveScenario,
    registeredChildren,
    availableToAddChildren: base.availableToAddChildren.filter(
      child => !registeredIds.has(child.id),
    ),
  };
}

const initialSeedFromJson =
  (childrenMock.activeScenario as FamilyScenario) === 'WITH_CHILDREN';

export const useChildrenStore = createAppStore<ChildrenStore>(
  'children',
  (set, get) => ({
    scenarioOverride: null,
    seedFromJson: initialSeedFromJson,
    sessionAdditions: [],

    setFamilyScenario: scenario => {
      set(state => {
        state.scenarioOverride = scenario;
        state.sessionAdditions = [];
        state.seedFromJson = scenario === 'WITH_CHILDREN';
      });
    },

    resetChildrenState: () => {
      set(state => {
        state.scenarioOverride = null;
        state.sessionAdditions = [];
        state.seedFromJson = initialSeedFromJson;
      });
    },

    getChildrenData: () => {
      const { scenarioOverride, seedFromJson, sessionAdditions } = get();
      return buildChildrenData({
        scenarioOverride,
        seedFromJson,
        sessionAdditions,
      });
    },

    getFamilyScenario: () => get().getChildrenData().activeScenario as FamilyScenario,

    registerChild: candidateId => {
      const data = get().getChildrenData();
      const existing = data.registeredChildren.find(
        child => child.id === candidateId,
      );
      if (existing) {
        return existing;
      }

      const candidate = data.availableToAddChildren.find(
        child => child.id === candidateId,
      );
      if (!candidate || candidate.verificationScenario !== 'SUCCESS') {
        return null;
      }

      const registered: RegisteredChild = {
        id: candidate.id,
        fullName: candidate.fullName,
        maskedIdentityNumber: candidate.maskedIdentityNumber,
        birthDate: candidate.birthDate,
        age: candidate.age,
        avatarUrl: candidate.avatarUrl,
        status: 'PENDING_APPROVAL',
        addedAt: new Date().toISOString(),
        account: buildAccountForCandidate(candidate),
      };

      set(state => {
        if (state.scenarioOverride === 'NO_CHILDREN') {
          state.scenarioOverride = null;
          state.seedFromJson = false;
        }
        state.sessionAdditions.push(registered);
      });

      return registered;
    },
  }),
);
