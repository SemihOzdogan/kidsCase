import type { ChildrenStore } from './types';

export const selectFamilyScenario = (s: ChildrenStore) => s.getFamilyScenario();

export const selectChildrenData = (s: ChildrenStore) => s.getChildrenData();

/** Stable fingerprint for useServiceQuery deps when family list changes. */
export const selectChildrenRevision = (s: ChildrenStore) =>
  [
    s.scenarioOverride ?? 'null',
    s.seedFromJson ? '1' : '0',
    s.sessionAdditions.map(child => child.id).join(','),
    Object.keys(s.memberOverrides)
      .sort()
      .map(id => `${id}:${s.memberOverrides[id]?.status ?? ''}`)
      .join(','),
  ].join('|');
