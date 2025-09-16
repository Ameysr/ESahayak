'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import BuyerForm from '@/components/buyers/BuyerForm';
import ProfileDropdown from '@/components/ProfileDropdown';
import { BuyerFormData } from '@/lib/validations';
import { Button } from "@/components/ui/button"
import { Loader } from '@/components/ui/loader'

export default function NewBuyerPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <Loader size={48} />
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Please log in to add a buyer.</p>
          <Button 
            onClick={() => router.push('/auth')}
            className="mt-2"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (data: BuyerFormData) => {
    try {
      setLoading(true);
      setError('');

      console.log('Submitting buyer data:', data);

      const response = await fetch('/api/buyers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();
      console.log('API response:', responseData);

      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to create buyer');
      }

      // Show success message
      alert(`Buyer created successfully! ${responseData.message || ''}`);
      
      router.push('/buyers');
      router.refresh();
    } catch (err) {
      console.error('Submit error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-semibold text-gray-900">ESahayak</h1>
              <span className="text-sm text-gray-500">Buyer Management</span>
            </div>
            <ProfileDropdown />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center mb-6">
            <Button
              onClick={() => router.back()}
              variant="outline"
              size="sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back
            </Button>
            <h2 className="text-3xl font-bold ml-4">Add New Buyer</h2>
          </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <BuyerForm
          onSubmit={handleSubmit}
          loading={loading}
        />
        </div>
      </div>
    </div>
  );
}