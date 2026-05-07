import { useEffect, useState } from 'react';
import {
  BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import { exportCSV } from '../utils/exportCSV';

const PIE_COLORS = ['#C9A84C', '#10B981', '#EF4444'];

const Glass = ({ children, style = {} }) => (
  <div style={{
    background: 'var(--bg-glass)',
    border: '1px solid var(--border-glass)',
    borderRadius: 16,
    padding: '20px',
    backdropFilter: 'blur(8px)',
    ...style
  }}>
    {children}
  </div>
);

const Badge = ({ label, type = 'gold' }) => {
  const styles = {
    gold: { background: 'var(--gold-bg)', color: 'var(--gold)', border: '1px solid var(--gold-border)' },
    green: { background: 'var(--emerald-bg)', color: 'var(--emerald)', border: '1px solid var(--emerald-border)' },
    red: { background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)' },
    gray: { background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' },
  };
  return (
    <span style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, fontWeight: 500, ...styles[type] }}>
      {label}
    </span>
  );
};

const ExportBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      background: 'rgba(255,255,255,0.06)',
      border: '1px solid var(--border-glass)',
      borderRadius: 8,
      padding: '5px 12px',
      fontSize: 11,
      color: 'var(--text-secondary)',
      cursor: 'pointer',
      fontWeight: 500,
      display: 'flex',
      alignItems: 'center',
      gap: 5
    }}
  >
    ↓ CSV
  </button>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(res => { setData(res.data); setLoading(false); });
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading dashboard...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const { summary, recent_payments, recent_loans, upcoming_payments, monthly_collections } = data;

  const collectionRate = summary.total_disbursed > 0
    ? ((summary.total_collected / summary.total_disbursed) * 100).toFixed(1)
    : 0;

  const pieData = [
    { name: 'Active', value: summary.active_loans },
    { name: 'Paid', value: summary.paid_loans },
    { name: 'Defaulted', value: summary.defaulted_loans },
  ].filter(d => d.value > 0);

  const statusBadge = (status) => {
    if (status === 'active') return <Badge label="Active" type="gold" />;
    if (status === 'paid') return <Badge label="Paid" type="green" />;
    return <Badge label={status} type="red" />;
  };

  const methodBadge = (method) => {
    if (method === 'mobile_money') return <Badge label="Mobile Money" type="green" />;
    if (method === 'bank_transfer') return <Badge label="Bank Transfer" type="gold" />;
    return <Badge label={method || 'Cash'} type="gray" />;
  };

  const daysUntil = (dateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr);
    due.setHours(0, 0, 0, 0);
    const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
    if (diff === 0) return { label: 'Today', color: 'var(--danger)' };
    if (diff === 1) return { label: 'Tomorrow', color: 'var(--gold)' };
    return { label: `${diff}d`, color: 'var(--text-secondary)' };
  };

  // Current month name
  const thisMonth = new Date().toLocaleString('default', { month: 'long' });

  return (
    <div style={{ maxWidth: 1200 }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Business Overview</h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>ConnectLending — Ghana Operations</p>
      </div>

      {/* Stat Cards Row 1 — All-time */}
      <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>All Time</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard title="Total Disbursed" value={`GHS ${summary.total_disbursed.toLocaleString()}`} trend="Capital deployed" glowColor="#C9A84C" />
        <StatCard title="Total Collected" value={`GHS ${summary.total_collected.toLocaleString()}`} trend={`${collectionRate}% collection rate`} glowColor="#10B981" />
        <StatCard title="Outstanding" value={`GHS ${summary.total_outstanding.toLocaleString()}`} trend="Awaiting collection" glowColor="#6366F1" />
        <StatCard title="Net Profit" value={`GHS ${summary.profit.toLocaleString()}`} subtitle={summary.profit >= 0 ? 'Profitable' : 'Loss'} glowColor={summary.profit >= 0 ? '#10B981' : '#EF4444'} />
      </div>

      {/* Stat Cards Row 2 — Loans + This Month */}
      <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>{thisMonth}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        <StatCard title="This Month Collected" value={`GHS ${summary.this_month_collected.toLocaleString()}`} trend={`${summary.this_month_payment_count} payments`} glowColor="#10B981" />
        <StatCard title="This Month Disbursed" value={`GHS ${summary.this_month_disbursed.toLocaleString()}`} trend={`${summary.this_month_loan_count} new loans`} glowColor="#C9A84C" />
        <StatCard title="Active Loans" value={summary.active_loans} subtitle={`${summary.total_loans} total`} glowColor="#6366F1" />
        <StatCard title="Overdue" value={summary.overdue_count} subtitle={`GHS ${summary.overdue_amount.toLocaleString()} at risk`} glowColor={summary.overdue_count > 0 ? '#EF4444' : '#10B981'} />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 20 }}>

        {/* Monthly Collections Bar Chart */}
        <Glass>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Monthly Collections</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>Last 6 months</div>
          {monthly_collections.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthly_collections}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1A1E2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }}
                  formatter={(v) => [`GHS ${parseFloat(v).toLocaleString()}`, 'Collected']}
                />
                <Bar dataKey="collected" fill="#C9A84C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No collection data yet</div>
          )}
        </Glass>

        {/* Loan Portfolio Pie */}
        <Glass>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Loan Portfolio</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Status breakdown</div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={4}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1A1E2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {pieData.map((entry, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: PIE_COLORS[i] }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{entry.name}</span>
                    </div>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          )}
        </Glass>
      </div>

      {/* Upcoming Payments Widget */}
      {upcoming_payments.length > 0 && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>⏰ Upcoming Payments</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Due in the next 7 days</div>
            </div>
            <ExportBtn onClick={() => exportCSV(upcoming_payments, 'upcoming-payments')} />
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                {['Customer', 'Phone', 'Amount Due', 'Due Date', 'Days Left'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '0 0 10px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {upcoming_payments.map((p, i) => {
                const d = daysUntil(p.due_date);
                return (
                  <tr key={i} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 0', color: 'var(--text-primary)', fontWeight: 600 }}>{p.customer_name}</td>
                    <td style={{ padding: '10px 0', color: 'var(--text-secondary)' }}>{p.customer_phone}</td>
                    <td style={{ padding: '10px 0', color: 'var(--gold)', fontWeight: 600 }}>GHS {parseFloat(p.amount_due).toLocaleString()}</td>
                    <td style={{ padding: '10px 0', color: 'var(--text-secondary)' }}>{new Date(p.due_date).toLocaleDateString('en-GB')}</td>
                    <td style={{ padding: '10px 0' }}>
                      <span style={{ color: d.color, fontWeight: 700, fontSize: 12 }}>{d.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Glass>
      )}

      {/* Recent Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

        {/* Recent Loans */}
        <Glass>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Recent Loans</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Badge label={`${summary.total_loans} total`} type="gold" />
              <ExportBtn onClick={() => exportCSV(recent_loans, 'recent-loans')} />
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                {['Customer', 'Amount', 'Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '0 0 10px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent_loans.length === 0 ? (
                <tr><td colSpan={3} style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: 12 }}>No loans yet</td></tr>
              ) : recent_loans.map(loan => (
                <tr key={loan.id} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px 0', color: 'var(--text-primary)', fontWeight: 500 }}>{loan.customer_name}</td>
                  <td style={{ padding: '10px 0', color: 'var(--text-secondary)' }}>GHS {parseFloat(loan.amount).toLocaleString()}</td>
                  <td style={{ padding: '10px 0' }}>{statusBadge(loan.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Glass>

        {/* Recent Payments */}
        <Glass>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Recent Payments</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Badge label={`GHS ${summary.total_collected.toLocaleString()}`} type="green" />
              <ExportBtn onClick={() => exportCSV(recent_payments, 'recent-payments')} />
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                {['Customer', 'Amount', 'Method'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '0 0 10px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent_payments.length === 0 ? (
                <tr><td colSpan={3} style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: 12 }}>No payments yet</td></tr>
              ) : recent_payments.map((p, i) => (
                <tr key={i} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px 0', color: 'var(--text-primary)', fontWeight: 500 }}>{p.customer_name}</td>
                  <td style={{ padding: '10px 0', color: 'var(--emerald)', fontWeight: 600 }}>GHS {parseFloat(p.amount_paid).toLocaleString()}</td>
                  <td style={{ padding: '10px 0' }}>{methodBadge(p.payment_method)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Glass>
      </div>
    </div>
  );
}