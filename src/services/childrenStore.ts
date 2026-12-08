import childrenMock from '../mock-data/children.json';
import type {
  CandidateChild,
  ChildrenData,
  FamilyScenario,
  RegisteredChild,
} from './types';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

type Listener = () => void;

let scenarioOverride: FamilyScenario | null = null;
/** When true, JSON `registeredChildren` are included in the live family list. */
let seedFromJson =
  (childrenMock.activeScenario as FamilyScenario) === 'WITH_CHILDREN';
let sessionAdditions: RegisteredChild[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach(listener => listener());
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

export function subscribeChildrenStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Force a family scenario at runtime (clears session additions).
 * Prefer this over editing children.json while the app is running.
 */
export function setFamilyScenario(scenario: FamilyScenario): void {
  scenarioOverride = scenario;
  sessionAdditions = [];
  seedFromJson = scenario === 'WITH_CHILDREN';
  emit();
}

/** Clears runtime override + session additions; falls back to children.json. */
export function resetChildrenState(): void {
  scenarioOverride = null;
  sessionAdditions = [];
  seedFromJson =
    (childrenMock.activeScenario as FamilyScenario) === 'WITH_CHILDREN';
  emit();
}

export function getFamilyScenarioSync(): FamilyScenario {
  return getChildrenState().activeScenario as FamilyScenario;
}

/**
 * Rebuilds from children.json + runtime override + session additions.
 */
export function getChildrenState(): ChildrenData {
  const base = clone(childrenMock);

  const effectiveScenario: FamilyScenario =
    scenarioOverride ??
    (sessionAdditions.length > 0 || seedFromJson
      ? 'WITH_CHILDREN'
      : 'NO_CHILDREN');

  const registeredChildren =
    effectiveScenario === 'NO_CHILDREN'
      ? []
      : dedupeById([
          ...(seedFromJson ? base.registeredChildren : []),
          ...sessionAdditions,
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

/**
 * Promotes a SUCCESS candidate for this session.
 * Effective scenario becomes WITH_CHILDREN until reset/override.
 */
export function registerChild(candidateId: string): RegisteredChild | null {
  const state = getChildrenState();
  const existing = state.registeredChildren.find(
    child => child.id === candidateId,
  );
  if (existing) {
    return existing;
  }

  const candidate = state.availableToAddChildren.find(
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

  if (scenarioOverride === 'NO_CHILDREN') {
    // Stay on an "empty → added" path: only session kids, not JSON seed.
    scenarioOverride = null;
    seedFromJson = false;
  }

  sessionAdditions = [...sessionAdditions, registered];
  emit();
  return registered;
}
