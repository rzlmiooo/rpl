import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/db';
import { transactions } from '@/db/schema';
import { sql, gte, lte, and } from 'drizzle-orm';
import { getSession } from '@/lib/auth';

// GET revenue reports with date range
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || 'daily'; // daily, weekly, monthly
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let dateFormat: string;
    switch (period) {
      case 'monthly':
        dateFormat = '%Y-%m';
        break;
      case 'weekly':
        dateFormat = '%Y-%u'; // Year-WeekNumber
        break;
      default:
        dateFormat = '%Y-%m-%d';
    }

    const conditions = [];
    if (from) conditions.push(sql`DATE(${transactions.createdAt}) >= ${from}`);
    if (to) conditions.push(sql`DATE(${transactions.createdAt}) <= ${to}`);

    const report = await db
      .select({
        period: sql<string>`DATE_FORMAT(${transactions.createdAt}, ${dateFormat})`.as('period'),
        totalTransactions: sql<number>`COUNT(*)`.as('total_transactions'),
        totalRevenue: sql<string>`SUM(${transactions.totalAmount})`.as('total_revenue'),
      })
      .from(transactions)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(sql`DATE_FORMAT(${transactions.createdAt}, ${dateFormat})`)
      .orderBy(sql`period DESC`);

    // Summary totals
    const [summary] = await db
      .select({
        totalTransactions: sql<number>`COUNT(*)`.as('total_transactions'),
        totalRevenue: sql<string>`COALESCE(SUM(${transactions.totalAmount}), 0)`.as('total_revenue'),
      })
      .from(transactions)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return NextResponse.json({
      success: true,
      data: {
        period,
        report,
        summary,
      },
    });
  } catch (error) {
    console.error('Report error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
