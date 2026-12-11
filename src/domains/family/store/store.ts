import { sessionAsyncStorage } from '@/auth/sessionAsyncStorage';
import { getChildrenMock } from '@/shared/mock-data/resolveTenantMocks';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import type {
  CandidateChild,
  ChildrenData,
  ChildrenStore,
  FamilyScenario,
  RegisteredChild,
} from './types';

/** Logical key — physically prefixed with the logged-in tenant via sessionAsyncStorage. */
const STORAGE_KEY = 'children.db.v3';
const SCHEMA_VERSION = 1;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter(item => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

function buildFreshAccount(seedId: string) {
  const suffix = seedId.replace(/\D/g, '').slice(-7).padStart(7, '0');
  const stamp = Date.now().toString().slice(-4);
  return {
    accountNumber: `1042-${suffix}${stamp}`.slice(0, 12),
    iban: `TR4400062001042${suffix}${stamp}`.slice(0, 26),
    branchName: 'Kadıköy Şubesi',
    currency: 'TRY',
    balance: 0,
    formattedBalance: '0,00 TL',
    availableBalance: 0,
    blockedAmount: 0,
    card: {
      cardId: `crd_${suffix}_${stamp}`,
      maskedCardNumber: '5400 **** **** 0000',
      cardType: 'PREPAID_YOUTH',
      cardStatus: 'PENDING',
      dailyLimit: 500,
    },
  };
}

function buildAccountForCandidate(candidate: CandidateChild) {
  return buildFreshAccount(candidate.id);
}

function buildClosedMember(child: RegisteredChild): RegisteredChild {
  return {
    ...clone(child),
    status: 'CLOSED',
    account: {
      ...clone(child.account),
      balance: 0,
      formattedBalance: '0,00 TL',
      availableBalance: 0,
      blockedAmount: 0,
      card: {
        ...clone(child.account.card),
        cardStatus: 'CANCELLED',
        dailyLimit: 0,
      },
    },
  };
}

function toReaddCandidate(child: RegisteredChild): CandidateChild {
  return {
    id: child.id,
    fullName: child.fullName,
    maskedIdentityNumber: child.maskedIdentityNumber,
    identityNumber: child.identityNumber,
    gsm: child.gsm,
    birthDate: child.birthDate,
    age: child.age,
    avatarUrl: child.avatarUrl ?? '',
    verificationScenario: 'SUCCESS',
  };
}

function buildReopenedMember(child: RegisteredChild): RegisteredChild {
  return {
    ...clone(child),
    status: 'PENDING_APPROVAL',
    addedAt: new Date().toISOString(),
    account: buildFreshAccount(child.id),
  };
}

function buildChildrenData(state: {
  scenarioOverride: FamilyScenario | null;
  seedFromJson: boolean;
  sessionAdditions: RegisteredChild[];
  memberOverrides: Record<string, RegisteredChild>;
  removedChildIds: string[];
}): ChildrenData {
  const base = getChildrenMock();
  const removed = new Set(state.removedChildIds);

  const registeredChildren = dedupeById([
    ...(state.seedFromJson ? base.registeredChildren : []),
    ...state.sessionAdditions,
  ])
    .filter(child => !removed.has(child.id))
    .map(child => state.memberOverrides[child.id] ?? child);

  const effectiveScenario: FamilyScenario =
    state.scenarioOverride === 'NO_CHILDREN'
      ? 'NO_CHILDREN'
      : registeredChildren.length > 0
        ? 'WITH_CHILDREN'
        : 'NO_CHILDREN';

  const visibleChildren =
    effectiveScenario === 'NO_CHILDREN' ? [] : registeredChildren;

  const registeredIds = new Set(visibleChildren.map(child => child.id));

  const readdableSeed = base.registeredChildren
    .filter(child => removed.has(child.id) && !registeredIds.has(child.id))
    .map(toReaddCandidate);

  const availableToAddChildren = dedupeById([
    ...base.availableToAddChildren.filter(
      child => !registeredIds.has(child.id),
    ),
    ...readdableSeed,
  ]);

  return {
    ...base,
    activeScenario: effectiveScenario,
    registeredChildren: visibleChildren,
    availableToAddChildren,
  };
}

const initialSeedFromJson =
  (getChildrenMock().activeScenario as FamilyScenario) === 'WITH_CHILDREN';

type ChildrenPersisted = Pick<
  ChildrenStore,
  | 'scenarioOverride'
  | 'seedFromJson'
  | 'sessionAdditions'
  | 'memberOverrides'
  | 'removedChildIds'
>;

function isFamilyScenario(value: unknown): value is FamilyScenario {
  return value === 'NO_CHILDREN' || value === 'WITH_CHILDREN';
}

function isPersistedChildrenState(
  value: unknown,
): value is ChildrenPersisted {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const doc = value as Partial<ChildrenPersisted>;
  if (typeof doc.seedFromJson !== 'boolean') {
    return false;
  }
  if (
    doc.scenarioOverride != null &&
    !isFamilyScenario(doc.scenarioOverride)
  ) {
    return false;
  }
  if (!Array.isArray(doc.sessionAdditions)) {
    return false;
  }
  if (
    !doc.memberOverrides ||
    typeof doc.memberOverrides !== 'object' ||
    Array.isArray(doc.memberOverrides)
  ) {
    return false;
  }
  if (doc.removedChildIds != null && !Array.isArray(doc.removedChildIds)) {
    return false;
  }
  return true;
}

export const useChildrenStore = createPersistedAppStore<
  ChildrenStore,
  ChildrenPersisted
>(
  'children',
  (set, get) => ({
    scenarioOverride: null,
    seedFromJson: initialSeedFromJson,
    sessionAdditions: [],
    memberOverrides: {},
    removedChildIds: [],

    setFamilyScenario: scenario => {
      set(state => {
        state.scenarioOverride = scenario;
        state.sessionAdditions = [];
        state.memberOverrides = {};
        state.removedChildIds = [];
        state.seedFromJson = scenario === 'WITH_CHILDREN';
      });
    },

    resetChildrenState: () => {
      set(state => {
        state.scenarioOverride = null;
        state.sessionAdditions = [];
        state.memberOverrides = {};
        state.removedChildIds = [];
        state.seedFromJson = initialSeedFromJson;
      });
      useChildrenStore.persist.clearStorage();
    },

    getChildrenData: () => {
      const {
        scenarioOverride,
        seedFromJson,
        sessionAdditions,
        memberOverrides,
        removedChildIds,
      } = get();
      return buildChildrenData({
        scenarioOverride,
        seedFromJson,
        sessionAdditions,
        memberOverrides,
        removedChildIds,
      });
    },

    getFamilyScenario: () =>
      get().getChildrenData().activeScenario as FamilyScenario,

    registerChild: candidateId => {
      const wasRemoved = get().removedChildIds.includes(candidateId);
      const seedChild = getChildrenMock().registeredChildren.find(
        child => child.id === candidateId,
      );

      if (wasRemoved && seedChild) {
        set(state => {
          if (state.scenarioOverride === 'NO_CHILDREN') {
            state.scenarioOverride = null;
            state.seedFromJson = true;
          }
          state.removedChildIds = state.removedChildIds.filter(
            id => id !== candidateId,
          );
          delete state.memberOverrides[candidateId];
          state.sessionAdditions = state.sessionAdditions.filter(
            child => child.id !== candidateId,
          );
        });
        return (
          get()
            .getChildrenData()
            .registeredChildren.find(child => child.id === candidateId) ?? null
        );
      }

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
        identityNumber: candidate.identityNumber,
        gsm: candidate.gsm,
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
        delete state.memberOverrides[candidateId];
        state.removedChildIds = state.removedChildIds.filter(
          id => id !== candidateId,
        );
        state.sessionAdditions.push(registered);
      });

      return registered;
    },

    closeChildAccount: childId => {
      const data = get().getChildrenData();
      const existing = data.registeredChildren.find(
        child => child.id === childId,
      );
      if (!existing || existing.status === 'CLOSED') {
        return null;
      }

      const closed = buildClosedMember(existing);
      set(state => {
        state.memberOverrides[childId] = closed;
      });
      return closed;
    },

    reopenChildAccount: childId => {
      const data = get().getChildrenData();
      const existing = data.registeredChildren.find(
        child => child.id === childId,
      );
      if (!existing || existing.status !== 'CLOSED') {
        return null;
      }

      const reopened = buildReopenedMember(existing);
      set(state => {
        state.memberOverrides[childId] = reopened;
      });
      return reopened;
    },

    removeChild: childId => {
      const data = get().getChildrenData();
      const existing = data.registeredChildren.find(
        child => child.id === childId,
      );
      if (!existing) {
        return null;
      }

      set(state => {
        if (!state.removedChildIds.includes(childId)) {
          state.removedChildIds.push(childId);
        }
        state.sessionAdditions = state.sessionAdditions.filter(
          child => child.id !== childId,
        );
        delete state.memberOverrides[childId];
      });
      return existing;
    },
  }),
  {
    name: STORAGE_KEY,
    storage: sessionAsyncStorage,
    version: SCHEMA_VERSION,
    partialize: state => ({
      scenarioOverride: state.scenarioOverride,
      seedFromJson: state.seedFromJson,
      sessionAdditions: state.sessionAdditions,
      memberOverrides: state.memberOverrides,
      removedChildIds: state.removedChildIds,
    }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<ChildrenPersisted> | undefined;
      if (incoming && isPersistedChildrenState(incoming)) {
        return {
          ...current,
          scenarioOverride: incoming.scenarioOverride ?? null,
          seedFromJson: incoming.seedFromJson,
          sessionAdditions: incoming.sessionAdditions,
          memberOverrides: incoming.memberOverrides,
          removedChildIds: incoming.removedChildIds ?? [],
        };
      }
      return current;
    },
  },
);
