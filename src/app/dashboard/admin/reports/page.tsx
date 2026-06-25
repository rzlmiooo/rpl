'use client';

import { useState, useEffect } from 'react';

interface ReportRow {
  period: string;
  totalTransactions: number;
  totalRevenue: string;
}

interface ReportData {
  period: string;
  report: ReportRow[];
  summary: {
    totalTransactions: number;
    totalRevenue: string;
  };
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [period, setPeriod] = useState('daily');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const now = new Date();
    const firstDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    setDateFrom(firstDay);
    setDateTo(today);
  }, []);

  useEffect(() => {
    if (dateFrom && dateTo) fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, dateFrom, dateTo]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ period });
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);

      const res = await fetch(`/api/reports?${params}`);
      const data = await res.json();
      if (data.success) setReportData(data.data);
    } catch {
      console.error('Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const fmt = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  const fmtShort = (val: number) => {
    if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)}jt`;
    if (val >= 1_000) return `Rp ${(val / 1_000).toFixed(0)}rb`;
    return `Rp ${val}`;
  };

  const fmtPeriod = (p: string) => {
    if (period === 'daily') {
      return new Date(p + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }
    if (period === 'monthly') {
      const [year, month] = p.split('-');
      return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    }
    return `W${p.split('-')[1]}`;
  };

  const fmtPeriodFull = (p: string) => {
    if (period === 'daily') {
      return new Date(p + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (period === 'monthly') {
      const [year, month] = p.split('-');
      return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    }
    return `Minggu ke-${p.split('-')[1]}, ${p.split('-')[0]}`;
  };

  const fmtDateRange = () => {
    if (!dateFrom || !dateTo) return '';
    const from = new Date(dateFrom + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const to = new Date(dateTo + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return `${from} — ${to}`;
  };

  const periodLabel = period === 'daily' ? 'Harian' : period === 'weekly' ? 'Mingguan' : 'Bulanan';

  // Chart data
  const maxRevenue = reportData ? Math.max(...reportData.report.map(r => parseFloat(r.totalRevenue)), 1) : 1;
  const avgRevenue = reportData && reportData.report.length > 0
    ? reportData.report.reduce((s, r) => s + parseFloat(r.totalRevenue), 0) / reportData.report.length
    : 0;

  return (
    <div className="report-page">

      {/* ===== TOP BAR (no-print) ===== */}
      <div className="report-toolbar no-print">
        <div className="report-toolbar-left">
          <div className="report-filter-group">
            <label>Periode</label>
            <div className="report-pills">
              {(['daily', 'weekly', 'monthly'] as const).map(p => (
                <button
                  key={p}
                  className={`report-pill ${period === p ? 'report-pill-active' : ''}`}
                  onClick={() => setPeriod(p)}
                >
                  {p === 'daily' ? 'Harian' : p === 'weekly' ? 'Mingguan' : 'Bulanan'}
                </button>
              ))}
            </div>
          </div>
          <div className="report-filter-group">
            <label>Dari</label>
            <input type="date" className="input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div className="report-filter-group">
            <label>Sampai</label>
            <input type="date" className="input" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => window.print()}>
          🖨️ Cetak Laporan
        </button>
      </div>

      {/* ===== PRINT HEADER ===== */}
      <div className="report-print-header">
        <div className="report-brand">
          <div className="report-brand-icon">LD</div>
          <div>
            <h1>Lawu Digital Magetan</h1>
            <p>Laporan Keuangan</p>
          </div>
        </div>
        <div className="report-meta">
          <div className="report-meta-item">
            <span className="report-meta-label">Periode</span>
            <span className="report-meta-value">{periodLabel}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Rentang</span>
            <span className="report-meta-value">{fmtDateRange()}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Dicetak</span>
            <span className="report-meta-value">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, borderColor: 'rgba(99,102,241,0.2)', borderTopColor: 'var(--primary)' }} />
        </div>
      ) : reportData ? (
        <>
          {/* ===== KPI CARDS ===== */}
          <div className="report-kpi-grid">
            <div className="report-kpi">
              <div className="report-kpi-header">
                <span className="report-kpi-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>💰</span>
                <span className="report-kpi-label">Total Pendapatan</span>
              </div>
              <div className="report-kpi-value">{fmt(reportData.summary.totalRevenue)}</div>
              <div className="report-kpi-sub">
                Periode {periodLabel.toLowerCase()} • {fmtDateRange()}
              </div>
            </div>

            <div className="report-kpi">
              <div className="report-kpi-header">
                <span className="report-kpi-icon" style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}>🧾</span>
                <span className="report-kpi-label">Total Transaksi</span>
              </div>
              <div className="report-kpi-value">{reportData.summary.totalTransactions.toLocaleString('id-ID')}</div>
              <div className="report-kpi-sub">
                {reportData.report.length} {periodLabel.toLowerCase()} aktif
              </div>
            </div>

            <div className="report-kpi">
              <div className="report-kpi-header">
                <span className="report-kpi-icon" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>📊</span>
                <span className="report-kpi-label">Rata-rata / Transaksi</span>
              </div>
              <div className="report-kpi-value">
                {reportData.summary.totalTransactions > 0
                  ? fmt(parseFloat(reportData.summary.totalRevenue) / reportData.summary.totalTransactions)
                  : fmt(0)}
              </div>
              <div className="report-kpi-sub">
                Nilai rata-rata per transaksi
              </div>
            </div>

            <div className="report-kpi">
              <div className="report-kpi-header">
                <span className="report-kpi-icon" style={{ background: 'rgba(6,182,212,0.12)', color: '#06b6d4' }}>📈</span>
                <span className="report-kpi-label">Rata-rata / {periodLabel}</span>
              </div>
              <div className="report-kpi-value">{fmt(avgRevenue)}</div>
              <div className="report-kpi-sub">
                Pendapatan rata-rata per {periodLabel.toLowerCase()}
              </div>
            </div>
          </div>

          {/* ===== CHART ===== */}
          {reportData.report.length > 0 && (
            <div className="report-chart-card">
              <div className="report-chart-header">
                <div>
                  <h3>Tren Pendapatan</h3>
                  <p>Grafik pendapatan {periodLabel.toLowerCase()} dalam rentang waktu yang dipilih</p>
                </div>
              </div>
              <div className="report-chart">
                <div className="report-chart-bars">
                  {reportData.report.slice().reverse().map((row, idx) => {
                    const revenue = parseFloat(row.totalRevenue);
                    const pct = (revenue / maxRevenue) * 100;
                    const isAboveAvg = revenue >= avgRevenue;
                    return (
                      <div className="report-bar-col" key={idx}>
                        <div className="report-bar-tooltip">{fmtShort(revenue)}</div>
                        <div className="report-bar-track">
                          <div
                            className={`report-bar-fill ${isAboveAvg ? 'bar-high' : 'bar-low'}`}
                            style={{ height: `${Math.max(pct, 3)}%`, animationDelay: `${idx * 60}ms` }}
                          />
                        </div>
                        <div className="report-bar-label">{fmtPeriod(row.period)}</div>
                      </div>
                    );
                  })}
                </div>
                {/* Average line label */}
                <div className="report-chart-legend">
                  <span className="legend-dot bar-high" /> Di atas rata-rata
                  <span className="legend-dot bar-low" style={{ marginLeft: '16px' }} /> Di bawah rata-rata
                  <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Rata-rata: {fmtShort(avgRevenue)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ===== TABLE ===== */}
          <div className="report-table-card">
            <div className="report-table-header">
              <h3>Detail Pendapatan</h3>
              <p>Rincian pendapatan per {periodLabel.toLowerCase()}</p>
            </div>
            <div className="report-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>No</th>
                    <th>Periode</th>
                    <th style={{ textAlign: 'center' }}>Transaksi</th>
                    <th style={{ textAlign: 'right' }}>Pendapatan</th>
                    <th style={{ textAlign: 'right', width: '120px' }}>Kontribusi</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.report.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                        Tidak ada data untuk periode yang dipilih
                      </td>
                    </tr>
                  ) : (
                    reportData.report.map((row, idx) => {
                      const revenue = parseFloat(row.totalRevenue);
                      const totalRev = parseFloat(reportData.summary.totalRevenue) || 1;
                      const pct = ((revenue / totalRev) * 100).toFixed(1);
                      return (
                        <tr key={idx}>
                          <td style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{idx + 1}</td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{fmtPeriodFull(row.period)}</div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className="badge badge-info">{row.totalTransactions}</span>
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                            {fmt(row.totalRevenue)}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="report-contrib">
                              <div className="report-contrib-bar">
                                <div className="report-contrib-fill" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="report-contrib-pct">{pct}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {reportData.report.length > 0 && (
                  <tfoot>
                    <tr>
                      <td colSpan={2} style={{ fontWeight: 800, fontSize: '0.95rem' }}>TOTAL</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.95rem' }}>
                        {reportData.summary.totalTransactions}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '0.95rem', color: 'var(--success)' }}>
                        {fmt(reportData.summary.totalRevenue)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        100%
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          {/* ===== FOOTER ===== */}
          <div className="report-footer">
            <p>Laporan ini dibuat secara otomatis oleh Sistem Kasir Lawu Digital Magetan</p>
            <p>Dicetak pada {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </>
      ) : null}
    </div>
  );
}
