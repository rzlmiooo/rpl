import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { users, products } from './schema';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

async function seed() {
  const connection = await mysql.createConnection(
    process.env.DATABASE_URL || 'mysql://root:@localhost:3306/sistem_kasir'
  );

  const db = drizzle(connection);

  console.log('🌱 Seeding database...');

  // Seed Admin user
  const adminPasswordHash = await bcrypt.hash('admin123', 12);
  await db.insert(users).values({
    name: 'Administrator',
    username: 'admin',
    passwordHash: adminPasswordHash,
    role: 'ADMIN',
  }).onDuplicateKeyUpdate({ set: { name: 'Administrator' } });

  // Seed Kasir user
  const kasirPasswordHash = await bcrypt.hash('kasir123', 12);
  await db.insert(users).values({
    name: 'Kasir 1',
    username: 'kasir1',
    passwordHash: kasirPasswordHash,
    role: 'CASHIER',
  }).onDuplicateKeyUpdate({ set: { name: 'Kasir 1' } });

  // Seed sample products
  const sampleProducts = [
    { sku: 'PRD-001', name: 'Pulsa Telkomsel 10rb', price: '11000.00', stock: 100 },
    { sku: 'PRD-002', name: 'Pulsa Telkomsel 25rb', price: '26000.00', stock: 100 },
    { sku: 'PRD-003', name: 'Pulsa Telkomsel 50rb', price: '51000.00', stock: 50 },
    { sku: 'PRD-004', name: 'Token Listrik 20rb', price: '21500.00', stock: 80 },
    { sku: 'PRD-005', name: 'Token Listrik 50rb', price: '51500.00', stock: 60 },
    { sku: 'PRD-006', name: 'Paket Data 5GB', price: '35000.00', stock: 75 },
    { sku: 'PRD-007', name: 'Paket Data 10GB', price: '55000.00', stock: 50 },
    { sku: 'PRD-008', name: 'Voucher WiFi 3 Jam', price: '5000.00', stock: 200 },
    { sku: 'PRD-009', name: 'Voucher WiFi 12 Jam', price: '15000.00', stock: 150 },
    { sku: 'PRD-010', name: 'Jasa Print A4 (per lembar)', price: '1000.00', stock: 500 },
  ];

  for (const product of sampleProducts) {
    await db.insert(products).values(product)
      .onDuplicateKeyUpdate({ set: { name: product.name } });
  }

  console.log('✅ Seeding completed!');
  console.log('👤 Admin  => username: admin  | password: admin123');
  console.log('👤 Kasir  => username: kasir1 | password: kasir123');

  await connection.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
