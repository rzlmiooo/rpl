import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/db';
import { products } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/auth';
import { productSchema } from '@/lib/validations';

// GET all products
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');

    let allProducts;
    if (search) {
      const { like } = await import('drizzle-orm');
      allProducts = await db
        .select()
        .from(products)
        .where(like(products.name, `%${search}%`));
    } else {
      allProducts = await db.select().from(products);
    }

    return NextResponse.json({ success: true, data: allProducts });
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// CREATE new product (Admin only)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const result = await db.insert(products).values({
      sku: parsed.data.sku || null,
      name: parsed.data.name,
      price: parsed.data.price.toString(),
      stock: parsed.data.stock,
    });

    return NextResponse.json(
      { success: true, data: { id: result[0].insertId } },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
