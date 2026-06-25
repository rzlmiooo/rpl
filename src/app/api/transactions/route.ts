import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/db';
import { transactions, transactionItems, products } from '@/db/schema';
import { eq, sql, desc, gte, lte, and } from 'drizzle-orm';
import { getSession } from '@/lib/auth';
import { transactionSchema } from '@/lib/validations';

// GET all transactions (with optional date filter)
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const conditions = [];
    if (from) conditions.push(sql`DATE(${transactions.createdAt}) >= ${from}`);
    if (to) conditions.push(sql`DATE(${transactions.createdAt}) <= ${to}`);

    const allTransactions = await db
      .select()
      .from(transactions)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(transactions.createdAt));

    return NextResponse.json({ success: true, data: allTransactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// CREATE new transaction (with auto stock update)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = transactionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { items, paymentAmount } = parsed.data;

    // Calculate total
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (paymentAmount < totalAmount) {
      return NextResponse.json(
        { success: false, error: 'Jumlah pembayaran kurang dari total belanja' },
        { status: 400 }
      );
    }

    // Verify stock availability
    for (const item of items) {
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);

      if (!product) {
        return NextResponse.json(
          { success: false, error: `Produk ID ${item.productId} tidak ditemukan` },
          { status: 400 }
        );
      }

      if (product.stock < item.qty) {
        return NextResponse.json(
          { success: false, error: `Stok ${product.name} tidak mencukupi (sisa: ${product.stock})` },
          { status: 400 }
        );
      }
    }

    // Database Transaction (ACID)
    const result = await db.transaction(async (tx) => {
      // 1. Insert transaction header
      const [newTransaction] = await tx.insert(transactions).values({
        cashierId: session.userId,
        totalAmount: totalAmount.toString(),
      });

      const txId = newTransaction.insertId;

      // 2. Insert items & update stock
      for (const item of items) {
        await tx.insert(transactionItems).values({
          transactionId: txId,
          productId: item.productId,
          qty: item.qty,
          priceAtTransaction: item.price.toString(),
          subtotal: (item.price * item.qty).toString(),
        });

        // Auto-update stock
        await tx.update(products)
          .set({ stock: sql`${products.stock} - ${item.qty}` })
          .where(eq(products.id, item.productId));
      }

      return {
        transactionId: txId,
        totalAmount,
        paymentAmount,
        change: paymentAmount - totalAmount,
      };
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    console.error('Transaction error:', error);
    return NextResponse.json({ success: false, error: 'Gagal memproses transaksi' }, { status: 500 });
  }
}
