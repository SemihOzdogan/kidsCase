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
  closeChildAccount,
  getParentInfo,
  getRegisteredChildren,
  getTransactions,
  hasRegisteredChildren,
  registerChild,
  reopenChildAccount,
  verifyFamilyMember,
} from '../src/services';
import { useChildrenStore } from '../src/store';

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
  expect(parentInfo.totalBalance).toBe(childrenMock.parentInfo.totalBalance);
  expect(parentInfo.formattedTotalBalance).toBe(
    childrenMock.parentInfo.formattedTotalBalance,
  );
  expect(transactions.length).toBeGreaterThan(0);
});

test('empty family state follows registered children list', async () => {
  useChildrenStore.getState().resetChildrenState();

  const seeded = await getRegisteredChildren();
  expect(await hasRegisteredChildren()).toBe(true);
  expect(seeded.map(child => child.fullName)).toEqual(
    childrenMock.registeredChildren.map(child => child.fullName),
  );

  useChildrenStore.getState().setFamilyScenario('NO_CHILDREN');

  expect(await hasRegisteredChildren()).toBe(false);
  expect(await getRegisteredChildren()).toEqual([]);
});

test('verifies family member by GSM and TCKN', async () => {
  useChildrenStore.getState().setFamilyScenario('NO_CHILDREN');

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
  useChildrenStore.getState().setFamilyScenario('NO_CHILDREN');

  const registered = await registerChild('chd_103');
  expect(registered?.fullName).toBe('Kerem Yılmaz');
  const [children, hasChildren] = await Promise.all([
    getRegisteredChildren(),
    hasRegisteredChildren(),
  ]);
  expect(hasChildren).toBe(true);
  expect(children.map(child => child.id)).toEqual(['chd_103']);
});

test('blocks closing a child account that still has balance', async () => {
  useChildrenStore.getState().resetChildrenState();
  const funded = (await getRegisteredChildren()).find(
    child => child.account.balance > 0 || child.account.blockedAmount > 0,
  );
  expect(funded).toBeTruthy();

  const result = await closeChildAccount(funded!.id);
  expect(result.status).toBe('blocked');
  if (result.status === 'blocked') {
    expect(['HAS_BALANCE', 'HAS_BLOCKED_FUNDS']).toContain(result.reason);
  }

  const stillThere = await getRegisteredChildren();
  expect(stillThere.some(child => child.id === funded!.id)).toBe(true);
});

test('closes a zero-balance child account but keeps family membership', async () => {
  useChildrenStore.getState().resetChildrenState();
  const before = await getRegisteredChildren();
  const closable = before.find(
    child =>
      child.status !== 'CLOSED' &&
      child.account.balance === 0 &&
      child.account.blockedAmount === 0,
  );
  expect(closable).toBeTruthy();

  const result = await closeChildAccount(closable!.id);
  expect(result).toEqual({
    status: 'closed',
    child: expect.objectContaining({
      id: closable!.id,
      status: 'CLOSED',
    }),
  });

  const after = await getRegisteredChildren();
  expect(after.map(child => child.id).sort()).toEqual(
    before.map(child => child.id).sort(),
  );
  expect(after.find(child => child.id === closable!.id)?.status).toBe('CLOSED');
});

test('reopens a closed child account as a new pending product', async () => {
  useChildrenStore.getState().resetChildrenState();
  const closable = (await getRegisteredChildren()).find(
    child =>
      child.status !== 'CLOSED' &&
      child.account.balance === 0 &&
      child.account.blockedAmount === 0,
  );
  expect(closable).toBeTruthy();

  await closeChildAccount(closable!.id);
  const reopened = await reopenChildAccount(closable!.id);
  expect(reopened?.id).toBe(closable!.id);
  expect(reopened?.status).toBe('PENDING_APPROVAL');
  expect(reopened?.account.card.cardStatus).toBe('PENDING');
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
