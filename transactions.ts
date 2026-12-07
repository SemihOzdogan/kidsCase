import transactionsMock from './src/mock-data/transactions.json';

const allMockTransactions = Object.values(
  transactionsMock.transactionsByChild,
).flatMap(group =>
  group.items.map(item => ({ ...item, childId: group.childId })),
);

export const transactions = allMockTransactions
  .map(item => ({
    id: item.id,
    title: item.title,
    category: item.category,
    childId: item.childId,
    status: item.status,
    day: item.date.slice(0, 10),
    time: item.date.slice(11, 16),
    amountInKurus: Math.round(item.amount * 100),
  }))
  .sort((left, right) =>
    `${right.day}T${right.time}`.localeCompare(`${left.day}T${left.time}`),
  );

export function formatAmount(amountInKurus: number) {
  const amount = (Math.abs(amountInKurus) / 100).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amountInKurus > 0 ? '+' : amountInKurus < 0 ? '-' : '';
  return `${sign}${amount} TL`;
}

export function formatBalance(amount: number) {
  return `${amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

export function formatDay(day: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${day}T12:00:00`));
}
