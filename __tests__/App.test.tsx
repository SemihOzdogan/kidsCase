/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { OperationsMenu } from '../src/components/OperationsMenu';
import childrenMock from '../src/mock-data/children.json';
import { transactions } from '../transactions';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});

test('builds the home summary from mock data', () => {
  const pendingApprovals = transactions.filter(
    item => item.status === 'PENDING_APPROVAL',
  );
  expect(childrenMock.parentInfo.totalBalance).toBe(255500);
  expect(childrenMock.parentInfo.formattedTotalBalance).toBe('255.500,00 TL');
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
    renderer = ReactTestRenderer.create(<OperationsMenu />);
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
    expect(renderer.root.findAllByProps({ children: label }).length).toBeGreaterThan(0);
  }
});
