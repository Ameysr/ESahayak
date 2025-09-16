import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { BuyerFormSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rate-limit';
import { z } from 'zod';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.user.id;

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build where clause for search filters
    const where: any = {
      // Show ALL leads from all users (but edit restrictions still apply)
      // This allows everyone to see all leads, but only creators can edit
    };

    // Optional: restrict to only current user's leads if mine=1
    const mine = searchParams.get('mine');
    if (mine === '1') {
      where.ownerId = userId;
    }

    // Add search filters
    const filters = ['city', 'propertyType', 'status', 'timeline'];
    filters.forEach(filter => {
      const value = searchParams.get(filter);
      if (value) where[filter] = value;
    });

    const search = searchParams.get('search');
    if (search) {
      // Use full-text search if it's more than one word, otherwise use simple search
      if (search.includes(' ')) {
        const searchQuery = await prisma.$queryRaw`
          SELECT id FROM buyers 
          WHERE search_vector @@ plainto_tsquery('english', ${search})
          ORDER BY ts_rank(search_vector, plainto_tsquery('english', ${search})) DESC
        `;
        const ids = (searchQuery as any[]).map(row => row.id);
        where.id = { in: ids };
      } else {
        where.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
        ];
      }
    }

    const buyers = await prisma.buyer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' },
      include: {
        owner: {
          select: { name: true, email: true }
        }
      }
    });

    const total = await prisma.buyer.count({
      where,
    });

    return NextResponse.json({
      buyers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('GET buyers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Rate limiting: 5 creates per minute per user
    const { allowed, remaining } = rateLimit(`create_buyer_${session.user.id}`, 5, 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'X-RateLimit-Remaining': remaining.toString() } }
      );
    }
    const userId = session.user.id;

    const body = await request.json();
    const validatedData = BuyerFormSchema.parse(body);

    const buyer = await prisma.buyer.create({
      data: {
        ...validatedData,
        ownerId: userId, // Always assign to the logged-in user
        tags: validatedData.tags || [],
      },
    });

    // Add to history
    await prisma.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedBy: userId,
        diff: { action: 'created', data: buyer },
      },
    });

    return NextResponse.json({
      message: 'Buyer created successfully!',
      buyer,
    });
  } catch (error) {
    console.error('POST buyer error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}