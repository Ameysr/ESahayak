'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Buyer } from '@prisma/client';
import BuyerTable from '@/components/buyers/BuyerTable';
import SearchFilters from '@/components/buyers/SearchFilters';
import ProfileDropdown from '@/components/ProfileDropdown';
import { Button } from "@/components/ui/button"
import { Loader } from '@/components/ui/loader'

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface BuyersResponse {
  buyers: Buyer[];
  pagination: Pagination;
}

export default function BuyersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBuyers = async () => {
    try {
      setLoading(true);
      setError(''); // Clear previous errors
      const params = new URLSearchParams(searchParams.toString());
      
      // Add pagination params if not present
      if (!params.has('page')) params.set('page', '1');
      if (!params.has('limit')) params.set('limit', '10');
      
      const response = await fetch(`/api/buyers?${params.toString()}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('API endpoint not found. Please check if the server is running.');
        } else if (response.status === 401) {
          throw new Error('Please log in to view buyers.');
        } else if (response.status === 500) {
          throw new Error('Server error. Please check your database connection.');
        } else {
          throw new Error(`Failed to fetch buyers (${response.status})`);
        }
      }
      
      const data: BuyersResponse & { message?: string } = await response.json();
      setBuyers(data.buyers || []);
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, pages: 0 });
      
      // Clear any previous errors since API is working
      setError('');
      
      // If there's a message from the API, show it as info (not error)
      if (data.message) {
        console.log('API message:', data.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setBuyers([]);
      setPagination({ page: 1, limit: 10, total: 0, pages: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth');
      return;
    }
    
    if (status === 'authenticated') {
      fetchBuyers();
    }
  }, [searchParams, status]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/buyers?${params.toString()}`);
  };

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <Loader size={48} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-medium text-red-800">Error Loading Buyers</h3>
            </div>
          </div>
          <p className="text-red-700 mb-4">{error}</p>
          <div className="flex space-x-3">
            <Button 
              onClick={fetchBuyers}
              variant="outline"
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              Try Again
            </Button>
            {error.includes('database') && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Database Setup Required</h4>
                <p className="text-blue-700 text-sm mb-3">
                  To use this application, you need to set up a database connection. 
                  You can either:
                </p>
                <ul className="text-blue-700 text-sm list-disc list-inside mb-3">
                  <li>Set up a local PostgreSQL database</li>
                  <li>Use a cloud database service like Neon, Supabase, or PlanetScale</li>
                  <li>Use SQLite for development (simpler setup)</li>
                </ul>
                <Button 
                  onClick={() => router.push('/buyers/new')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Try Adding a Buyer (Demo Mode)
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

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
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Buyer Leads</h2>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                const isMine = params.get('mine') === '1';
                if (isMine) {
                  params.delete('mine');
                } else {
                  params.set('mine', '1');
                  params.set('page', '1');
                }
                router.push(`/buyers?${params.toString()}`);
              }}
              variant="outline"
            >
              {searchParams.get('mine') === '1' ? 'Showing: My leads' : 'Show: My leads'}
            </Button>
            <Button
              onClick={() => router.push('/buyers/new')}
            >
              Add New Buyer
            </Button>
          </div>
        </div>

        <SearchFilters /> {/* Added buyers prop here */}
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader size={48} />
          </div>
        ) : buyers.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No buyers found</h3>
            <p className="text-gray-500 mb-4">
              {searchParams.toString() 
                ? "No buyers match your current search criteria. Try adjusting your filters."
                : "You haven't added any buyers yet. Get started by creating your first buyer lead."
              }
            </p>
            <Button
              onClick={() => router.push('/buyers/new')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Add Your First Buyer
            </Button>
          </div>
        ) : (
          <>
            <BuyerTable buyers={buyers} />
            
            {/* Pagination */}
            <div className="flex justify-between items-center mt-4">
              <p className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} results
              </p>
              
              <div className="flex space-x-2">
                <Button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  variant="outline"
                  size="sm"
                >
                  Previous
                </Button>
                
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <Button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      variant={pagination.page === page ? "default" : "outline"}
                      size="sm"
                    >
                      {page}
                    </Button>
                  );
                })}
                
                {pagination.pages > 5 && <span className="px-2 py-1">...</span>}
                
                <Button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  variant="outline"
                  size="sm"
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}