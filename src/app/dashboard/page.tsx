'use client';

import { useState, useEffect } from 'react';

interface DashboardStats {
  totalProducts: number;
  lowStockCount: number;
  todayTransactions: number;
  todayRevenue: string;
}

interface RecentTransaction {
  id: number;
  totalAmount: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    lowStockCount: 0,
    todayTransactions: 0,
    todayRevenue: '0',
  });
  const [recentTx, setRecentTx] = useState<RecentTransaction[]>([]);
  const [lowStockItems, setLowStockItems] = useState<{ name: string; stock: number }[]>([]);

  useEffect(() => {
    // Fetch products for stats
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const products = data.data;
          const lowStock = products.filter((p: { stock: number }) => p.stock <= 10);
          setStats(prev => ({
            ...prev,
            totalProducts: products.length,
            lowStockCount: lowStock.length,
          }));
          setLowStockItems(lowStock.slice(0, 5).map((p: { name: string; stock: number }) => ({
            name: p.name,
            stock: p.stock,
          })));
        }
      });

    // Fetch today's transactions (use local date, not UTC)
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    fetch(`/api/transactions?from=${today}&to=${today}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const txs = data.data;
          const totalRevenue = txs.reduce((sum: number, t: { totalAmount: string }) =>
            sum + parseFloat(t.totalAmount), 0);
          setStats(prev => ({
            ...prev,
            todayTransactions: txs.length,
            todayRevenue: totalRevenue.toLocaleString('id-ID'),
          }));
          setRecentTx(txs.slice(0, 5));
        }
      });
  }, []);

  const formatCurrency = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    });
  };

  return (
    <div className="animate-slideUp">
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Selamat datang di Sistem Kasir Lawu Digital Magetan</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon purple">📦</div>
          <div className="stat-info">
            <h3>Total Produk</h3>
            <div className="stat-value">{stats.totalProducts}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon green">💰</div>
          <div className="stat-info">
            <h3>Pendapatan Hari Ini</h3>
            <div className="stat-value">Rp {stats.todayRevenue}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon cyan">🧾</div>
          <div className="stat-info">
            <h3>Transaksi Hari Ini</h3>
            <div className="stat-value">{stats.todayTransactions}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon orange">⚠️</div>
          <div className="stat-info">
            <h3>Stok Menipis</h3>
            <div className="stat-value">{stats.lowStockCount}</div>
          </div>
        </div>
      </div>

      <div className="content-grid">
        {/* Recent Transactions */}
        <div className="card">
          <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>🧾 Transaksi Terbaru</h3>
          {recentTx.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>
              Belum ada transaksi hari ini
            </p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Total</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTx.map(tx => (
                    <tr key={tx.id}>
                      <td><span className="badge badge-primary">#{tx.id}</span></td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(tx.totalAmount)}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{formatTime(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="card">
          <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>⚠️ Peringatan Stok Menipis</h3>
          {lowStockItems.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>
              Semua stok aman 👍
            </p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Sisa Stok</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.name}</td>
                      <td>
                        <span className={`badge ${item.stock <= 5 ? 'badge-danger' : 'badge-warning'}`}>
                          {item.stock} unit
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
