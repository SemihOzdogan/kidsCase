import type { ChildrenStore } from './types';

export const selectFamilyScenario = (s: ChildrenStore) => s.getFamilyScenario();

export const selectChildrenData = (s: ChildrenStore) => s.getChildrenData();

export const selectCanAddMoreChildren = (s: ChildrenStore) => {
  const data = s.getChildrenData();
  return data.registeredChildren.length < data.parentInfo.maxAllowedChildren;
};

export const selectChildrenRevision = (s: ChildrenStore) =>
  [
    s.scenarioOverride ?? 'null',
    s.seedFromJson ? '1' : '0',
    s.sessionAdditions.map(child => child.id).join(','),
    Object.keys(s.memberOverrides)
      .sort()
      .map(id => `${id}:${s.memberOverrides[id]?.status ?? ''}`)
      .join(','),
    [...s.removedChildIds].sort().join(','),
  ].join('|');
