import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { BuyerFormSchema } from '@/lib/validations';

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => {
    const parts: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === ',' && !inQuotes) {
        parts.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    parts.push(cur);
    return parts.map(s => s.trim());
  });
  return { headers, rows };
}

function mapCsvEnums(row: Record<string, any>) {
  // bhk: CSV: 1|2|3|4|Studio -> schema: Studio|One|Two|Three|Four
  const bhkMap: Record<string, string> = {
    '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four', 'Studio': 'Studio'
  };
  if (row.bhk) row.bhk = bhkMap[row.bhk] || row.bhk;

  // timeline: 0-3m|3-6m|>6m|Exploring -> ZeroToThree|ThreeToSix|MoreThanSix|Exploring
  const timelineMap: Record<string, string> = {
    '0-3m': 'ZeroToThree', '3-6m': 'ThreeToSix', '>6m': 'MoreThanSix', 'Exploring': 'Exploring'
  };
  if (row.timeline) row.timeline = timelineMap[row.timeline] || row.timeline;

  // source: Walk-in -> WalkIn
  const sourceMap: Record<string, string> = { 'Walk-in': 'WalkIn' };
  if (row.source) row.source = sourceMap[row.source] || row.source;

  return row;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.user.id;

    const text = await request.text();
    const { headers, rows } = parseCSV(text);

    const expectedHeaders = ['fullName','email','phone','city','propertyType','bhk','purpose','budgetMin','budgetMax','timeline','source','notes','tags','status'];
    const headerMismatch = expectedHeaders.some((h, i) => (headers[i] || '').toLowerCase() !== h.toLowerCase());
    if (headerMismatch) {
      return NextResponse.json({ error: 'Invalid CSV headers', expected: expectedHeaders, got: headers }, { status: 400 });
    }

    if (rows.length > 200) {
      return NextResponse.json({ error: 'Row limit exceeded (max 200)' }, { status: 400 });
    }

    const errors: Array<{ row: number; message: string }> = [];
    const validData: any[] = [];

    rows.forEach((cols, idx) => {
      const row: Record<string, any> = {};
      headers.forEach((h, i) => { row[h] = cols[i] ?? ''; });

      // Coerce types and split tags
      row.budgetMin = row.budgetMin ? Number(row.budgetMin) : undefined;
      row.budgetMax = row.budgetMax ? Number(row.budgetMax) : undefined;
      row.tags = row.tags ? String(row.tags).split(';').map((t: string) => t.trim()).filter(Boolean) : [];

      mapCsvEnums(row);

      const result = BuyerFormSchema.safeParse(row);
      if (!result.success) {
        const issues = result.error.issues.map(i => i.message).join('; ');
        errors.push({ row: idx + 2, message: issues }); // +2 accounts for header + 1-indexed
      } else {
        validData.push(result.data);
      }
    });

    let inserted = 0;
    if (validData.length > 0) {
      await prisma.$transaction(async (tx) => {
        for (const data of validData) {
          const buyer = await tx.buyer.create({
            data: { ...data, ownerId: userId, tags: data.tags || [] },
          });
          await tx.buyerHistory.create({
            data: {
              buyerId: buyer.id,
              changedBy: userId,
              diff: { action: 'created', data: { fullName: buyer.fullName, phone: buyer.phone } },
            },
          });
          inserted += 1;
        }
      });
    }

    return NextResponse.json({ inserted, errors });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
