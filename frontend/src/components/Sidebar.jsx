import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Banknote, CreditCard, TrendingUp, AlertTriangle, Receipt, Settings as SettingsIcon, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/loans', label: 'Loans', icon: Banknote },
  { path: '/payments', label: 'Payments', icon: CreditCard },
  { path: '/reports', label: 'Reports', icon: TrendingUp },
  { path: '/overdue', label: 'Overdue', icon: AlertTriangle },
  { path: '/expenses', label: 'Expenses', icon: Receipt },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside style={{
      width: 220,
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-subtle)',
      position: 'fixed',
      top: 0, left: 0,
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 50
    }}>

      {/* Logo */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <span style={{ fontSize: 16 }}>🏦</span>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
              ConnectLending
            </div>
            <div style={{ fontSize: 9, color: 'var(--gold)', letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 }}>
              Ghana
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 2, textTransform: 'uppercase', padding: '0 8px', marginBottom: 12 }}>
          Main Menu
        </div>
        {links.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 10, marginBottom: 2,
                background: active ? 'var(--gold-bg)' : 'transparent',
                borderLeft: active ? '2px solid var(--gold)' : '2px solid transparent',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}>
                <Icon size={15} color={active ? 'var(--gold)' : 'var(--text-secondary)'} />
                <span style={{
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  color: active ? 'var(--gold)' : 'var(--text-secondary)'
                }}>
                  {label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom — User Info + Sign Out */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 10,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid var(--border-subtle)',
          marginBottom: 8
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: '#0F1117', flexShrink: 0
          }}>
            {user?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'CL'}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.full_name || 'Admin'}
            </div>
            <div style={{ fontSize: 10, color: 'var(--gold)' }}>
              {user?.role || 'admin'}
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%',
            background: 'var(--danger-bg)',
            color: 'var(--danger)',
            border: '1px solid var(--danger-border)',
            borderRadius: 10, padding: '8px',
            fontSize: 12, fontWeight: 600, cursor: 'pointer'
          }}
        >
          Sign Out
        </button>
      </div>

    </aside>
  );
}