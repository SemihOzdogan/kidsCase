/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { OperationsMenu } from '../src/components/OperationsMenu';
import childrenMock from '../src/mock-data/children.json';
import operationsMock from '../src/mock-data/operations.json';
import {
  getParentInfo,
  getRegisteredChildren,
  getTransactions,
  hasRegisteredChildren,
  registerChild,
  resetChildrenState,
  setFamilyScenario,
  verifyFamilyMember,
} from '../src/services';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});

test('builds the home summary from mock service data', async () => {
  const [parentInfo, transactions] = await Promise.all([
    getParentInfo(),
    getTransactions(),
  ]);
  const pendingApprovals = transactions.filter(
    item => item.status === 'PENDING_APPROVAL',
  );
  expect(parentInfo.totalBalance).toBe(childrenMock.parentInfo.totalBalance);
  expect(parentInfo.formattedTotalBalance).toBe(
    childrenMock.parentInfo.formattedTotalBalance,
  );
  expect(pendingApprovals).toHaveLength(2);
  expect(
    pendingApprovals.reduce(
      (total, item) => total + Math.abs(item.amountInKurus),
      0,
    ),
  ).toBe(42000);
});

test('switches between NO_CHILDREN and WITH_CHILDREN at runtime', async () => {
  resetChildrenState();

  setFamilyScenario('NO_CHILDREN');
  expect(await hasRegisteredChildren()).toBe(false);
  expect(await getRegisteredChildren()).toEqual([]);

  setFamilyScenario('WITH_CHILDREN');
  const withChildren = await getRegisteredChildren();
  expect(await hasRegisteredChildren()).toBe(true);
  expect(withChildren.map(child => child.fullName)).toEqual([
    'Can Yılmaz',
    'Zeynep Nazlıcan İdil Yılmaz',
  ]);

  setFamilyScenario('NO_CHILDREN');
  expect(await getRegisteredChildren()).toEqual([]);
});

test('verifies family member by GSM and TCKN', async () => {
  setFamilyScenario('NO_CHILDREN');
  const matched = await verifyFamilyMember({
    gsm: '5551112233',
    tckn: '78901234510',
  });
  expect(matched?.id).toBe('chd_103');
  expect(matched?.verificationScenario).toBe('SUCCESS');

  const missing = await verifyFamilyMember({
    gsm: '5000000000',
    tckn: '11111111111',
  });
  expect(missing).toBeNull();
});

test('registers a SUCCESS candidate into the family list', async () => {
  setFamilyScenario('NO_CHILDREN');
  const registered = await registerChild('chd_103');
  expect(registered?.fullName).toBe('Kerem Yılmaz');
  const [children, hasChildren] = await Promise.all([
    getRegisteredChildren(),
    hasRegisteredChildren(),
  ]);
  expect(hasChildren).toBe(true);
  expect(children.map(child => child.id)).toEqual(['chd_103']);
});

test('renders the designed operations menu', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <OperationsMenu items={operationsMock.items as never} />,
    );
  });

  for (const label of [
    'Western Union',
    'FAST İşlemleri',
    'Kliq Ailem',
    'QR İşlemleri',
    'Para Yükle',
    'Para Gönder',
    'Para İste',
    'Ödeme Yap',
    'Sıkça Sorulan Sorular',
  ]) {
    expect(
      renderer.root.findAllByProps({ children: label }).length,
    ).toBeGreaterThan(0);
  }
});
