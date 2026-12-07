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
  getTransactions,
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
