import { mysqlTable, serial, varchar, int, timestamp, decimal } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { enum: ['ADMIN', 'CASHIER'], length: 20 }).notNull().default('CASHIER'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = mysqlTable('products', {
  id: int('id').autoincrement().primaryKey(),
  sku: varchar('sku', { length: 50 }).unique(),
  name: varchar('name', { length: 255 }).notNull(),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  stock: int('stock').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const transactions = mysqlTable('transactions', {
  id: int('id').autoincrement().primaryKey(),
  cashierId: int('cashier_id').references(() => users.id).notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const transactionItems = mysqlTable('transaction_items', {
  id: int('id').autoincrement().primaryKey(),
  transactionId: int('transaction_id').references(() => transactions.id).notNull(),
  productId: int('product_id').references(() => products.id).notNull(),
  qty: int('qty').notNull(),
  priceAtTransaction: decimal('price_at_transaction', { precision: 10, scale: 2 }).notNull(),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull(),
});
