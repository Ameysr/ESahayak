'use client'

import { Buyer, BuyerHistory } from '@prisma/client'
import { useRouter } from 'next/navigation'
import HistoryList from './HistoryList'

// Update the interfaces to match what's actually being returned
interface LimitedUser {
  name: string | null;
  email: string;
}

interface BuyerWithHistory extends Buyer {
  owner: LimitedUser
  history: (BuyerHistory & { user: LimitedUser })[]
}

interface BuyerDetailsProps {
  buyer: BuyerWithHistory
  isOwner: boolean
}

export default function BuyerDetails({ buyer, isOwner }: BuyerDetailsProps) {
  const router = useRouter()

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this buyer?')) {
      const res = await fetch(`/api/buyers/${buyer.id}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        router.push('/buyers')
        router.refresh()
      } else {
        alert('Failed to delete buyer')
      }
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="bg-white dark:bg-card border border-gray-200 dark:border-border rounded-lg shadow-sm">
        {/* Header with actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-6 border-b border-gray-200 dark:border-border">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-foreground">{buyer.fullName}</h1>
            <div className="text-sm text-gray-500 dark:text-muted-foreground">
              Owner: {buyer.owner.name || buyer.owner.email}
            </div>
          </div>
          {isOwner && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => router.push(`/buyers/${buyer.id}/edit`)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Buyer Details */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="rounded-lg border border-gray-200 dark:border-border bg-gray-50 dark:bg-card p-5 shadow-inner">
              <h3 className="font-semibold mb-3 text-gray-800 dark:text-foreground">Contact Information</h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500 dark:text-muted-foreground">Email:</span> <span className="text-gray-900 dark:text-foreground">{buyer.email || 'N/A'}</span></p>
                <p><span className="text-gray-500 dark:text-muted-foreground">Phone:</span> <span className="text-gray-900 dark:text-foreground">{buyer.phone}</span></p>
              </div>
            </div>
            
            <div className="rounded-lg border border-gray-200 dark:border-border bg-gray-50 dark:bg-card p-5 shadow-inner">
              <h3 className="font-semibold mb-3 text-gray-800 dark:text-foreground">Property Preferences</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <p><span className="text-gray-500 dark:text-muted-foreground">City:</span> <span className="text-gray-900 dark:text-foreground">{buyer.city}</span></p>
                <p><span className="text-gray-500 dark:text-muted-foreground">Property Type:</span> <span className="text-gray-900 dark:text-foreground">{buyer.propertyType}</span></p>
                <p><span className="text-gray-500 dark:text-muted-foreground">BHK:</span> <span className="text-gray-900 dark:text-foreground">{buyer.bhk || 'N/A'}</span></p>
                <p><span className="text-gray-500 dark:text-muted-foreground">Purpose:</span> <span className="text-gray-900 dark:text-foreground">{buyer.purpose}</span></p>
              </div>
            </div>
            
            <div className="rounded-lg border border-gray-200 dark:border-border bg-gray-50 dark:bg-card p-5 shadow-inner">
              <h3 className="font-semibold mb-3 text-gray-800 dark:text-foreground">Budget & Timeline</h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500 dark:text-muted-foreground">Budget:</span> <span className="text-gray-900 dark:text-foreground">₹{buyer.budgetMin?.toLocaleString() || 'N/A'} - ₹{buyer.budgetMax?.toLocaleString() || 'N/A'}</span></p>
                <p><span className="text-gray-500 dark:text-muted-foreground">Timeline:</span> <span className="text-gray-900 dark:text-foreground">{buyer.timeline}</span></p>
              </div>
            </div>
            
            <div className="rounded-lg border border-gray-200 dark:border-border bg-gray-50 dark:bg-card p-5 shadow-inner">
              <h3 className="font-semibold mb-3 text-gray-800 dark:text-foreground">Other Information</h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500 dark:text-muted-foreground">Source:</span> <span className="text-gray-900 dark:text-foreground">{buyer.source}</span></p>
                <p className="flex items-center gap-2">
                  <span className="text-gray-500 dark:text-muted-foreground">Status:</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    buyer.status === 'New' ? 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' :
                    buyer.status === 'Converted' ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' :
                    buyer.status === 'Dropped' ? 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300' :
                    'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300'
                  }`}>{buyer.status}</span>
                </p>
                <p><span className="text-gray-500 dark:text-muted-foreground">Owner:</span> <span className="text-gray-900 dark:text-foreground">{buyer.owner.name || buyer.owner.email}</span></p>
              </div>
            </div>

            {buyer.tags && buyer.tags.length > 0 && (
              <div className="lg:col-span-2 rounded-lg border border-gray-200 dark:border-border bg-gray-50 dark:bg-card p-5 shadow-inner">
                <h3 className="font-semibold mb-3 text-gray-800 dark:text-foreground">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {buyer.tags.map((tag, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300 text-xs font-medium px-2.5 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {buyer.notes && (
              <div className="lg:col-span-2 rounded-lg border border-gray-200 dark:border-border bg-gray-50 dark:bg-card p-5 shadow-inner">
                <h3 className="font-semibold mb-3 text-gray-800 dark:text-foreground">Notes</h3>
                <p className="whitespace-pre-wrap text-sm text-gray-900 dark:text-foreground">{buyer.notes}</p>
              </div>
            )}
          </div>

          {/* History Section */}
          <div>
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-foreground">History</h2>
            <HistoryList history={buyer.history} />
          </div>
        </div>
      </div>
    </div>
  )
}