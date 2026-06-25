import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

export const productSchema = z.object({
  sku: z.string().optional(),
  name: z.string().min(1, 'Nama barang wajib diisi'),
  price: z.number().positive('Harga harus lebih dari 0'),
  stock: z.number().int().min(0, 'Stok tidak boleh negatif'),
});

export const transactionSchema = z.object({
  items: z.array(z.object({
    productId: z.number(),
    qty: z.number().int().min(1, 'Jumlah minimal 1'),
    price: z.number().positive(),
  })).min(1, 'Minimal 1 item dalam transaksi'),
  paymentAmount: z.number().positive('Jumlah bayar harus lebih dari 0'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
