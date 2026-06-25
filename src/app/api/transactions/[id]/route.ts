import { NextResponse } from 'next/server';
import { db } from '@/db';
import { transactions, transactionItems, products, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/auth';

// GET single transaction with items
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const txId = parseInt(id);

    // Get transaction header
    const [transaction] = await db
      .select({
        id: transactions.id,
        totalAmount: transactions.totalAmount,
        createdAt: transactions.createdAt,
        cashierName: users.name,
      })
      .from(transactions)
      .innerJoin(users, eq(transactions.cashierId, users.id))
      .where(eq(transactions.id, txId))
      .limit(1);

    if (!transaction) {
      return NextResponse.json({ success: false, error: 'Transaksi tidak ditemukan' }, { status: 404 });
    }

    // Get transaction items
    const items = await db
      .select({
        id: transactionItems.id,
        productName: products.name,
        qty: transactionItems.qty,
        price: transactionItems.priceAtTransaction,
        subtotal: transactionItems.subtotal,
      })
      .from(transactionItems)
      .innerJoin(products, eq(transactionItems.productId, products.id))
      .where(eq(transactionItems.transactionId, txId));

    return NextResponse.json({
      success: true,
      data: { ...transaction, items },
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
