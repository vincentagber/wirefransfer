import RecipientCard from '@/components/RecipientCard';

interface TransferPageProps {
  params: {
    id: string;
  };
}

export default function TransferPage({ params }: TransferPageProps) {
  return (
    <div className="w-full flex items-center justify-center py-6 sm:py-10">
      <RecipientCard transferId={params.id} />
    </div>
  );
}

