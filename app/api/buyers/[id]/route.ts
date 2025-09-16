import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { BuyerFormSchema } from '@/lib/validations';
import { z } from 'zod';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    const buyer = await prisma.buyer.findUnique({
      where: { id: params.id },
      include: {
        history: {
          take: 5,
          orderBy: { changedAt: 'desc' },
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
      },
    });

    if (!buyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // STRICT AUTHORIZATION: Only owner can access (admin removed for strict ownership)
    if (buyer.ownerId !== userId) {
      console.log('GET Access denied: User', userId, 'tried to access buyer owned by', buyer.ownerId);
      return NextResponse.json({ error: 'Forbidden - You can only access your own leads' }, { status: 403 });
    }

    return NextResponse.json(buyer);
  } catch (error) {
    console.error('GET buyer error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Check if the buyer exists first
    const existingBuyer = await prisma.buyer.findUnique({
      where: { id: params.id },
    });

    if (!existingBuyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // STRICT AUTHORIZATION: Only the creator/owner can edit
    if (existingBuyer.ownerId !== userId) {
      console.log('PUT Access denied: User', userId, 'tried to edit buyer owned by', existingBuyer.ownerId);
      return NextResponse.json({ 
        error: 'Forbidden - You can only edit leads that you created' 
      }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = BuyerFormSchema.parse(body);

    // Check for concurrency conflict
    if (body.updatedAt && new Date(body.updatedAt) < existingBuyer.updatedAt) {
      return NextResponse.json(
        { error: 'Record has been modified by someone else, please refresh' },
        { status: 409 }
      );
    }

    const updatedBuyer = await prisma.$transaction(async (tx) => {
      const buyer = await tx.buyer.update({
        where: { id: params.id },
        data: {
          ...validatedData,
          tags: validatedData.tags || [],
          // Ensure ownerId cannot be changed
          ownerId: existingBuyer.ownerId,
        },
      });

      // Record changes in history
      const diff: Record<string, { old: any; new: any }> = {};
      Object.keys(validatedData).forEach(key => {
        const typedKey = key as keyof typeof validatedData;
        if (existingBuyer[typedKey as keyof typeof existingBuyer] !== validatedData[typedKey]) {
          diff[key] = {
            old: existingBuyer[typedKey as keyof typeof existingBuyer],
            new: validatedData[typedKey],
          };
        }
      });

      if (Object.keys(diff).length > 0) {
        await tx.buyerHistory.create({
          data: {
            buyerId: buyer.id,
            changedBy: userId,
            diff,
          },
        });
      }

      return buyer;
    });

    return NextResponse.json(updatedBuyer);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    console.error('PUT buyer error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    const buyer = await prisma.buyer.findUnique({
      where: { id: params.id },
    });

    if (!buyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // STRICT AUTHORIZATION: Only the creator/owner can delete
    if (buyer.ownerId !== userId) {
      console.log('DELETE Access denied: User', userId, 'tried to delete buyer owned by', buyer.ownerId);
      return NextResponse.json({ 
        error: 'Forbidden - You can only delete leads that you created' 
      }, { status: 403 });
    }

    await prisma.buyer.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: 'Buyer deleted successfully' });
  } catch (error) {
    console.error('DELETE buyer error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}