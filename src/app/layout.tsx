import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lawu Digital Magetan | Sistem Kasir",
  description: "Sistem Kasir Berbasis Web untuk Lawu Digital Magetan - Mengelola transaksi, stok barang, dan laporan keuangan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
