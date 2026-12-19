import TransactionDetails from '@/components/TransactionDetails.js';

export default async function TransactionPage({ params }) {
  const { id } = await params;
  return <TransactionDetails key={id} id={id} />;
}
