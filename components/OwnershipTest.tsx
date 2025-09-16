'use client';

import { useSession } from 'next-auth/react';

interface OwnershipTestProps {
  buyerOwnerId: string;
}

export default function OwnershipTest({ buyerOwnerId }: OwnershipTestProps) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const isOwner = currentUserId && buyerOwnerId === currentUserId;

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
      <h3 className="text-sm font-medium text-yellow-800 mb-2">Ownership Test (Remove in Production)</h3>
      <div className="text-xs text-yellow-700 space-y-1">
        <div>Current User ID: {currentUserId || 'Not logged in'}</div>
        <div>Buyer Owner ID: {buyerOwnerId}</div>
        <div>Is Owner: {isOwner ? '✅ YES' : '❌ NO'}</div>
        <div>Can Edit: {isOwner ? '✅ YES' : '❌ NO'}</div>
      </div>
    </div>
  );
}

