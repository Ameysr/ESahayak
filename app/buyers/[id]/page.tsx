import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import BuyerDetails from '@/components/buyers/BuyerDetails';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function BuyerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/login');
  }

  const buyer = await prisma.buyer.findUnique({
    where: { id },
    include: {
      owner: {
        select: { name: true, email: true }
      },
      history: {
        include: {
          user: {
            select: { name: true, email: true }
          }
        },
        orderBy: { changedAt: 'desc' }
      }
    }
  });

  if (!buyer) {
    notFound();
  }

  const isOwner = session.user.id === buyer.ownerId;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Link href="/buyers" className="text-2xl font-semibold text-gray-900">ESahayak</Link>
              <Link href="/buyers" className="text-sm text-gray-500">Buyer Management</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center mb-6">
          <Link href="/buyers" className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>
          <h2 className="text-3xl font-bold ml-4">Lead Details</h2>
        </div>

        <BuyerDetails buyer={buyer} isOwner={isOwner} />
      </div>
    </div>
  );
}