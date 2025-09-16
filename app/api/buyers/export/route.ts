import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
        
    // Build where clause based on filters
    const where: any = {
      // Export ALL leads from all users (but edit restrictions still apply)
      // This allows everyone to export all leads, but only creators can edit
    };
        
    const filters = ['city', 'propertyType', 'status', 'timeline'];
    filters.forEach(filter => {
      const value = searchParams.get(filter);
      if (value) where[filter] = value;
    });

    const search = searchParams.get('search');
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }

    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    // Convert to CSV
    const headers = ['fullName', 'email', 'phone', 'city', 'propertyType', 'bhk', 'purpose', 'budgetMin', 'budgetMax', 'timeline', 'source', 'notes', 'tags', 'status'];
    let csv = headers.join(',') + '\n';

    buyers.forEach(buyer => {
      const row = headers.map(header => {
        let value = buyer[header as keyof typeof buyer];
        if (value === null || value === undefined) {
          value = '';
        } else if (Array.isArray(value)) {
          value = value.join(';');
        }
        // Escape quotes and wrap in quotes if contains comma
        if (typeof value === 'string' && value.includes(',')) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      });
      csv += row.join(',') + '\n';
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="my-buyers.csv"',
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}