import childrenMock from './children.json';

export type FamilyScenario = 'NO_CHILDREN' | 'WITH_CHILDREN';

type ChildrenFile = typeof childrenMock & {
  activeScenario?: FamilyScenario;
};

const data = childrenMock as ChildrenFile;

export function getFamilyScenario(): FamilyScenario {
  return data.activeScenario ?? 'WITH_CHILDREN';
}

export function getRegisteredChildren() {
  if (getFamilyScenario() === 'NO_CHILDREN') {
    return [] as typeof childrenMock.registeredChildren;
  }
  return childrenMock.registeredChildren;
}

export function hasRegisteredChildren() {
  return getRegisteredChildren().length > 0;
}

export function canAddMoreChildren() {
  return (
    getRegisteredChildren().length < childrenMock.parentInfo.maxAllowedChildren
  );
}
