'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import BuyerForm from './BuyerForm';
import { Buyer } from '@prisma/client';
import { BuyerFormData } from '@/lib/validations';

interface EditBuyerClientProps {
  buyer: Buyer;
}

export default function EditBuyerClient({ buyer }: EditBuyerClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: BuyerFormData) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/buyers/${buyer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to update buyer');
      }
      router.push(`/buyers/${buyer.id}`);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BuyerForm initialData={buyer} onSubmit={handleSubmit} loading={loading} onCancel={() => router.back()} />
  );
}


