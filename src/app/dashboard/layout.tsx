'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { JWTPayload } from '@/lib/auth';
import FloatingConfig from '@/components/FloatingConfig';

interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: string[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊', roles: ['ADMIN', 'CASHIER'] },
  { label: 'Kasir', href: '/dashboard/cashier', icon: '🛒', roles: ['ADMIN', 'CASHIER'] },
  { label: 'Data Barang', href: '/dashboard/admin/products', icon: '📦', roles: ['ADMIN'] },
  { label: 'Laporan', href: '/dashboard/admin/reports', icon: '📈', roles: ['ADMIN'] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<JWTPayload | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setUser(data.data);
        } else {
          router.push('/login');
        }
      })
      .catch(() => router.push('/login'));
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const filteredNav = navItems.filter(item =>
    user ? item.roles.includes(user.role) : false
  );

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3, borderColor: 'rgba(99,102,241,0.2)', borderTopColor: 'var(--primary)' }}></div>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">LD</div>
            <div>
              <h1>Lawu Digital</h1>
              <p>Sistem Kasir</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-title">Menu Utama</div>
            {filteredNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`nav-item ${pathname === item.href ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  router.push(item.href);
                }}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <h4>{user.name}</h4>
              <p>{user.role === 'ADMIN' ? 'Administrator' : 'Kasir'}</p>
            </div>
          </div>
          <button
            id="logout-button"
            className="nav-item"
            onClick={handleLogout}
            style={{ color: 'var(--danger)', marginTop: '4px' }}
          >
            <span className="nav-icon">🚪</span>
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <main className="main-content animate-fadeIn">
        {children}
      </main>

      <FloatingConfig user={user} onLogout={handleLogout} />
    </div>
  );
}
