'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

type ThemeMode = 'light' | 'dark' | 'system';

interface UserData {
  userId: number;
  username: string;
  name: string;
  role: 'ADMIN' | 'CASHIER';
}

interface FloatingConfigProps {
  user: UserData | null;
  onLogout: () => void;
}

export default function FloatingConfig({ user, onLogout }: FloatingConfigProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'theme' | 'zoom' | 'account'>('theme');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [zoom, setZoom] = useState(100);
  const [isClosing, setIsClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);

  // Load saved preferences
  useEffect(() => {
    const savedTheme = localStorage.getItem('lawu-theme') as ThemeMode | null;
    const savedZoom = localStorage.getItem('lawu-zoom');

    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    }
    if (savedZoom) {
      const z = parseInt(savedZoom);
      setZoom(z);
      applyZoom(z);
    }
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isOpen &&
        panelRef.current &&
        fabRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        !fabRef.current.contains(e.target as Node)
      ) {
        handleClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const applyTheme = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    root.removeAttribute('data-theme');

    if (mode === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', mode);
    }
  }, []);

  const applyZoom = (z: number) => {
    document.documentElement.style.fontSize = `${z}%`;
  };

  const handleThemeChange = (mode: ThemeMode) => {
    setTheme(mode);
    applyTheme(mode);
    localStorage.setItem('lawu-theme', mode);
  };

  const handleZoomChange = (value: number) => {
    const clamped = Math.min(150, Math.max(75, value));
    setZoom(clamped);
    applyZoom(clamped);
    localStorage.setItem('lawu-zoom', String(clamped));
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 250);
  };

  const togglePanel = () => {
    if (isOpen) {
      handleClose();
    } else {
      setIsOpen(true);
    }
  };

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('system');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme, applyTheme]);

  const themeOptions: { value: ThemeMode; icon: string; label: string }[] = [
    { value: 'light', icon: '☀️', label: 'Terang' },
    { value: 'dark', icon: '🌙', label: 'Gelap' },
    { value: 'system', icon: '💻', label: 'Sistem' },
  ];

  const zoomPresets = [75, 85, 90, 100, 110, 125, 150];

  return (
    <>
      {/* Floating Action Button */}
      <button
        ref={fabRef}
        id="floating-config-btn"
        className={`fab-config ${isOpen ? 'fab-active' : ''}`}
        onClick={togglePanel}
        aria-label="Pengaturan"
        title="Pengaturan"
      >
        <span className="fab-icon">
          <svg className={`fab-gear ${isOpen ? 'fab-gear-spin' : ''}`} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
          </svg>
        </span>
        <span className="fab-pulse-ring" />
      </button>

      {/* Config Panel */}
      {isOpen && (
        <div
          ref={panelRef}
          className={`config-panel ${isClosing ? 'config-panel-closing' : 'config-panel-opening'}`}
        >
          {/* Panel Header */}
          <div className="config-header">
            <h3>⚙️ Pengaturan</h3>
            <button className="config-close" onClick={handleClose}>✕</button>
          </div>

          {/* Tabs */}
          <div className="config-tabs">
            <button
              className={`config-tab ${activeTab === 'theme' ? 'config-tab-active' : ''}`}
              onClick={() => setActiveTab('theme')}
            >
              🎨 Tema
            </button>
            <button
              className={`config-tab ${activeTab === 'zoom' ? 'config-tab-active' : ''}`}
              onClick={() => setActiveTab('zoom')}
            >
              🔍 Skala
            </button>
            <button
              className={`config-tab ${activeTab === 'account' ? 'config-tab-active' : ''}`}
              onClick={() => setActiveTab('account')}
            >
              👤 Akun
            </button>
          </div>

          {/* Tab Content */}
          <div className="config-body">
            {/* === THEME TAB === */}
            {activeTab === 'theme' && (
              <div className="config-section animate-fadeIn">
                <p className="config-label">Mode Tampilan</p>
                <div className="theme-grid">
                  {themeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      className={`theme-option ${theme === opt.value ? 'theme-option-active' : ''}`}
                      onClick={() => handleThemeChange(opt.value)}
                    >
                      <span className="theme-option-icon">{opt.icon}</span>
                      <span className="theme-option-label">{opt.label}</span>
                      {theme === opt.value && (
                        <span className="theme-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="theme-preview">
                  <div className="theme-preview-bar" />
                  <div className="theme-preview-content">
                    <div className="theme-preview-line" style={{ width: '80%' }} />
                    <div className="theme-preview-line" style={{ width: '60%' }} />
                    <div className="theme-preview-line" style={{ width: '90%' }} />
                  </div>
                </div>
              </div>
            )}

            {/* === ZOOM TAB === */}
            {activeTab === 'zoom' && (
              <div className="config-section animate-fadeIn">
                <p className="config-label">Skala Tampilan</p>

                <div className="zoom-display">
                  <span className="zoom-value">{zoom}%</span>
                </div>

                <div className="zoom-slider-wrap">
                  <span className="zoom-label-sm">A</span>
                  <input
                    type="range"
                    className="zoom-slider"
                    min="75"
                    max="150"
                    step="5"
                    value={zoom}
                    onChange={(e) => handleZoomChange(parseInt(e.target.value))}
                  />
                  <span className="zoom-label-lg">A</span>
                </div>

                <div className="zoom-presets">
                  {zoomPresets.map((z) => (
                    <button
                      key={z}
                      className={`zoom-preset ${zoom === z ? 'zoom-preset-active' : ''}`}
                      onClick={() => handleZoomChange(z)}
                    >
                      {z}%
                    </button>
                  ))}
                </div>

                <button
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', marginTop: '12px' }}
                  onClick={() => handleZoomChange(100)}
                >
                  ↩️ Reset ke 100%
                </button>
              </div>
            )}

            {/* === ACCOUNT TAB === */}
            {activeTab === 'account' && (
              <div className="config-section animate-fadeIn">
                <div className="account-card">
                  <div className="account-avatar">
                    {user?.name.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="account-info">
                    <h4>{user?.name || '-'}</h4>
                    <p>@{user?.username || '-'}</p>
                  </div>
                  <span className={`badge ${user?.role === 'ADMIN' ? 'badge-primary' : 'badge-success'}`}>
                    {user?.role === 'ADMIN' ? 'Admin' : 'Kasir'}
                  </span>
                </div>

                <div className="account-details">
                  <div className="account-row">
                    <span className="account-row-label">ID Pengguna</span>
                    <span className="account-row-value">#{user?.userId}</span>
                  </div>
                  <div className="account-row">
                    <span className="account-row-label">Username</span>
                    <span className="account-row-value">{user?.username}</span>
                  </div>
                  <div className="account-row">
                    <span className="account-row-label">Role</span>
                    <span className="account-row-value">{user?.role === 'ADMIN' ? 'Administrator' : 'Kasir'}</span>
                  </div>
                  <div className="account-row">
                    <span className="account-row-label">Status</span>
                    <span className="account-row-value">
                      <span className="badge badge-success">● Aktif</span>
                    </span>
                  </div>
                </div>

                <button
                  className="btn btn-danger btn-block"
                  style={{ marginTop: '16px' }}
                  onClick={onLogout}
                >
                  🚪 Keluar dari Akun
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
