'use client';

import { Buyer } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface BuyerTableProps {
  buyers: Buyer[];
}

export default function BuyerTable({ buyers }: BuyerTableProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const formatBudget = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not specified';
    if (!min) return `Up to ₹${max?.toLocaleString()}`;
    if (!max) return `₹${min.toLocaleString()}+`;
    return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`;
  };

  const formatTimeline = (timeline: string) => {
    return timeline
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase());
  };

  // Check if current user owns this buyer
  const isOwner = (buyer: Buyer) => {
    return currentUserId && buyer.ownerId === currentUserId;
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                City
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                Property Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                Budget
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                Timeline
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                Created By
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                Last Updated
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                History
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {buyers.map((buyer) => (
              <tr key={buyer.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{buyer.fullName}</div>
                  {buyer.email && (
                    <div className="text-sm text-gray-500">{buyer.email}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {buyer.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 hidden sm:table-cell">
                  {buyer.city}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 hidden md:table-cell">
                  {buyer.propertyType}
                  {buyer.bhk && ` (${buyer.bhk})`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 hidden lg:table-cell">
                  {formatBudget(buyer.budgetMin, buyer.budgetMax)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 hidden lg:table-cell">
                  {formatTimeline(buyer.timeline)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    buyer.status === 'New' ? 'bg-blue-100 text-blue-800' :
                    buyer.status === 'Converted' ? 'bg-green-100 text-green-800' :
                    buyer.status === 'Dropped' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }` }>
                    {buyer.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 hidden md:table-cell">
                  {(buyer as any).owner ? ((buyer as any).owner.name || (buyer as any).owner.email) : 'Unknown'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">
                  {new Date(buyer.updatedAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hidden sm:table-cell">
                  <button onClick={() => router.push(`/buyers/${buyer.id}`)} className="hover:underline">
                    View History
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  {/* View button - everyone can view their own leads */}
                  <button
                    onClick={() => router.push(`/buyers/${buyer.id}`)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </button>
                  
                  {/* Edit button - ONLY show if current user is the owner */}
                  {isOwner(buyer) && (
                    // In your BuyerTable.tsx, change the edit button to:
                    <button
                      onClick={() => router.push(`/buyers/${buyer.id}/edit`)}
                      className="text-green-600 hover:text-green-900"
                    >
                      Edit
                    </button>
                  )}
                  
                  {/* Delete button - ONLY show if current user is the owner */}
                  {isOwner(buyer) && (
                    <button
                      onClick={async () => {
                        if (confirm('Are you sure you want to delete this buyer?')) {
                          const res = await fetch(`/api/buyers/${buyer.id}`, { method: 'DELETE' })
                          if (res.ok) {
                            router.refresh()
                          } else {
                            alert('Failed to delete buyer')
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  )}
                  
                  {/* Show owner info for debugging (remove in production) */}
                  <div className="text-xs text-gray-400 mt-1 hidden md:block">
                    Owner ID: {buyer.ownerId} | Your ID: {currentUserId}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}