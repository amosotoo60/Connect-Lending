import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import api from '../api/axios';

const Glass = ({ children, style = {} }) => (
  <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: 16, padding: '20px', backdropFilter: 'blur(8px)', ...style }}>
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
  return <span style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, fontWeight: 500, ...styles[type] }}>{label}</span>;
};

const MetricCard = ({ title, value, sub, color = 'var(--gold)' }) => (
  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: color, opacity: 0.12 }} />
    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>{title}</div>
    <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color, marginTop: 6, fontWeight: 500 }}>{sub}</div>}
  </div>
);

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/profitability').then(res => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading reports...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const { summary, monthly_collections, monthly_disbursements, loan_breakdown } = data;

  const statusBadge = (status) => {
    if (status === 'active') return <Badge label="Active" type="gold" />;
    if (status === 'paid') return <Badge label="Paid" type="green" />;
    return <Badge label="Defaulted" type="red" />;
  };

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
          Profitability & Reports
        </h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Full financial overview of ConnectLending operations
        </p>
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <MetricCard
          title="Total Disbursed"
          value={`GHS ${summary.total_disbursed.toLocaleString()}`}
          sub="Capital deployed"
          color="var(--gold)"
        />
        <MetricCard
          title="Total Collected"
          value={`GHS ${summary.total_collected.toLocaleString()}`}
          sub={`${summary.collection_rate}% collection rate`}
          color="var(--emerald)"
        />
        <MetricCard
          title="Interest Expected"
          value={`GHS ${summary.total_interest_expected.toLocaleString()}`}
          sub="Projected earnings"
          color="var(--gold)"
        />
        <MetricCard
          title="Net Profit"
          value={`GHS ${summary.net_profit.toLocaleString()}`}
          sub={summary.net_profit >= 0 ? 'Profitable ✓' : 'Loans still active'}
          color={summary.net_profit >= 0 ? 'var(--emerald)' : 'var(--danger)'}
        />
        <MetricCard
          title="Outstanding"
          value={`GHS ${summary.total_outstanding.toLocaleString()}`}
          sub="Pending collection"
          color="var(--gold)"
        />
        <MetricCard
          title="Overdue Amount"
          value={`GHS ${summary.overdue_amount.toLocaleString()}`}
          sub={`${summary.overdue_count} overdue payments`}
          color={summary.overdue_count > 0 ? 'var(--danger)' : 'var(--emerald)'}
        />
        <MetricCard
          title="ROI"
          value={`${summary.roi}%`}
          sub="Return on investment"
          color={summary.roi >= 0 ? 'var(--emerald)' : 'var(--danger)'}
        />
        <MetricCard
          title="Paid Loans"
          value={`${summary.paid_loans} / ${summary.total_loans}`}
          sub={`${summary.defaulted_loans} defaulted`}
          color="var(--emerald)"
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>

        {/* Monthly Collections */}
        <Glass>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Monthly Collections</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>Payments received per month</div>
          {monthly_collections.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthly_collections}>
                <defs>
                  <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1A1E2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }}
                  formatter={(v) => [`GHS ${parseFloat(v).toLocaleString()}`, 'Collected']}
                />
                <Area type="monotone" dataKey="collected" stroke="#10B981" strokeWidth={2} fill="url(#emeraldGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          )}
        </Glass>

        {/* Monthly Disbursements */}
        <Glass>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Monthly Disbursements</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>Loans issued per month</div>
          {monthly_disbursements.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthly_disbursements}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1A1E2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }}
                  formatter={(v) => [`GHS ${parseFloat(v).toLocaleString()}`, 'Disbursed']}
                />
                <Bar dataKey="disbursed" fill="#C9A84C" radius={[6, 6, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          )}
        </Glass>
      </div>

      {/* Per Loan Breakdown */}
      <Glass style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Loan Profitability Breakdown</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Per loan performance</div>
          </div>
          <Badge label={`${summary.total_loans} loans`} type="gold" />
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {['Customer', 'Principal', 'Interest Expected', 'Total Expected', 'Collected', 'Outstanding', 'Status'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loan_breakdown.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>No loans yet</td></tr>
            ) : (
              loan_breakdown.map((loan, i) => {
                const outstanding = parseFloat(loan.total_expected) - parseFloat(loan.total_paid);
                const isProfit = parseFloat(loan.total_paid) > parseFloat(loan.amount);
                return (
                  <tr key={loan.id}
                    style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '13px 20px', fontWeight: 600, color: 'var(--text-primary)' }}>{loan.customer_name}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--gold)', fontWeight: 600 }}>GHS {parseFloat(loan.amount).toLocaleString()}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--text-secondary)' }}>GHS {parseFloat(loan.interest_expected).toLocaleString()}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--text-secondary)' }}>GHS {parseFloat(loan.total_expected).toLocaleString()}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--emerald)', fontWeight: 600 }}>GHS {parseFloat(loan.total_paid).toLocaleString()}</td>
                    <td style={{ padding: '13px 20px', color: outstanding > 0 ? 'var(--danger)' : 'var(--emerald)', fontWeight: 600 }}>
                      GHS {outstanding > 0 ? outstanding.toLocaleString() : '0'}
                    </td>
                    <td style={{ padding: '13px 20px' }}>{statusBadge(loan.status)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </Glass>
    </div>
  );
}