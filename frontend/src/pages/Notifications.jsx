import { useEffect, useState } from 'react';
import api from '../api/axios';

const Glass = ({ children, style = {} }) => (
  <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: 16, padding: '20px', backdropFilter: 'blur(8px)', ...style }}>
    {children}
  </div>
);

const typeConfig = {
  overdue: {
    icon: '⚠️',
    color: 'var(--danger)',
    bg: 'var(--danger-bg)',
    border: 'var(--danger-border)',
    label: 'Overdue'
  },
  due_soon: {
    icon: '⏰',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.1)',
    border: 'rgba(245,158,11,0.3)',
    label: 'Due Soon'
  },
  payment: {
    icon: '✅',
    color: 'var(--emerald)',
    bg: 'var(--emerald-bg)',
    border: 'var(--emerald-border)',
    label: 'Payment'
  },
  new_customer: {
    icon: '👤',
    color: '#818CF8',
    bg: 'rgba(99,102,241,0.12)',
    border: 'rgba(99,102,241,0.3)',
    label: 'New Customer'
  },
  new_loan: {
    icon: '💰',
    color: 'var(--gold)',
    bg: 'var(--gold-bg)',
    border: 'var(--gold-border)',
    label: 'New Loan'
  }
};

const priorityConfig = {
  high: { color: 'var(--danger)', label: 'High' },
  medium: { color: '#F59E0B', label: 'Medium' },
  low: { color: 'var(--text-muted)', label: 'Low' }
};

const timeAgo = (dateStr) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export default function Notifications() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/notifications').then(res => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading notifications...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const { notifications, unread } = data;

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'overdue', label: 'Overdue' },
    { key: 'due_soon', label: 'Due Soon' },
    { key: 'payment', label: 'Payments' },
    { key: 'new_customer', label: 'Customers' },
    { key: 'new_loan', label: 'Loans' },
  ];

  const filtered = filter === 'all'
    ? notifications
    : notifications.filter(n => n.type === filter);

  return (
    <div style={{ maxWidth: 800 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
            Notifications
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {unread > 0
              ? <span style={{ color: 'var(--danger)' }}>{unread} require your attention</span>
              : 'All caught up — no urgent items'
            }
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {unread > 0 && (
            <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 20, padding: '4px 14px', fontSize: 12, color: 'var(--danger)', fontWeight: 600 }}>
              {unread} urgent
            </div>
          )}
          <div style={{ background: 'var(--gold-bg)', border: '1px solid var(--gold-border)', borderRadius: 20, padding: '4px 14px', fontSize: 12, color: 'var(--gold)', fontWeight: 600 }}>
            {notifications.length} total
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 20 }}>
        {Object.entries(typeConfig).map(([type, config]) => {
          const count = notifications.filter(n => n.type === type).length;
          return (
            <div
              key={type}
              onClick={() => setFilter(filter === type ? 'all' : type)}
              style={{
                background: filter === type ? config.bg : 'var(--bg-card)',
                border: `1px solid ${filter === type ? config.border : 'var(--border-subtle)'}`,
                borderRadius: 12, padding: '14px',
                cursor: 'pointer', transition: 'all 0.2s',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: 20, marginBottom: 6 }}>{config.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: filter === type ? config.color : 'var(--text-primary)' }}>{count}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{config.label}</div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              background: filter === f.key ? 'linear-gradient(135deg, #C9A84C, #E8C96A)' : 'rgba(255,255,255,0.05)',
              color: filter === f.key ? '#0F1117' : 'var(--text-secondary)',
              border: `1px solid ${filter === f.key ? 'transparent' : 'var(--border-glass)'}`,
              borderRadius: 8, padding: '6px 14px',
              fontSize: 12, fontWeight: 500, cursor: 'pointer'
            }}
          >
            {f.label}
            {f.key !== 'all' && (
              <span style={{ marginLeft: 6, opacity: 0.7 }}>
                ({notifications.filter(n => n.type === f.key).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <Glass style={{ textAlign: 'center', padding: '64px 20px' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🎉</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
            All Clear!
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            No notifications in this category
          </div>
        </Glass>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(n => {
            const config = typeConfig[n.type];
            const priority = priorityConfig[n.priority];
            return (
              <div
                key={n.id}
                style={{
                  background: 'var(--bg-glass)',
                  border: `1px solid ${n.priority === 'high' ? config.border : 'var(--border-glass)'}`,
                  borderLeft: `3px solid ${config.color}`,
                  borderRadius: 12,
                  padding: '16px 20px',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  transition: 'background 0.15s'
                }}
              >
                {/* Icon */}
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: config.bg,
                  border: `1px solid ${config.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18
                }}>
                  {config.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {n.title}
                      </span>
                      <span style={{
                        fontSize: 9, padding: '2px 8px', borderRadius: 20, fontWeight: 600,
                        background: config.bg, color: config.color, border: `1px solid ${config.border}`
                      }}>
                        {config.label}
                      </span>
                      {n.priority !== 'low' && (
                        <span style={{
                          fontSize: 9, padding: '2px 8px', borderRadius: 20, fontWeight: 600,
                          color: priority.color,
                          background: 'rgba(255,255,255,0.05)',
                          border: `1px solid ${priority.color}44`
                        }}>
                          {priority.label} Priority
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0, marginLeft: 12 }}>
                      {timeAgo(n.created_at)}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    {n.message}
                  </p>
                  {n.customer_phone && (
                    <div style={{ marginTop: 8 }}>
                      <span style={{
                        fontSize: 11, color: 'var(--gold)', fontWeight: 500,
                        background: 'var(--gold-bg)', border: '1px solid var(--gold-border)',
                        borderRadius: 6, padding: '3px 10px'
                      }}>
                        📞 {n.customer_phone}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}