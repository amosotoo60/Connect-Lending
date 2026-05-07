import { useEffect, useState } from 'react';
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
    purple: { background: 'rgba(99,102,241,0.12)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)' },
  };
  return <span style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, fontWeight: 500, ...styles[type] }}>{label}</span>;
};

const urgencyColor = (days) => {
  if (days >= 30) return 'var(--danger)';
  if (days >= 14) return '#F59E0B';
  return 'var(--gold)';
};

const urgencyBadge = (days) => {
  if (days >= 30) return <Badge label={`${days}d overdue`} type="red" />;
  if (days >= 14) return <Badge label={`${days}d overdue`} type="gold" />;
  return <Badge label={`${days}d overdue`} type="gray" />;
};

export default function Overdue() {
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  const fetchOverdue = () => {
    api.get('/overdue').then(res => {
      setOverdue(res.data);
      setLoading(false);
    });
  };

  useEffect(() => { fetchOverdue(); }, []);

  const handleDefault = async (loan_id, customer_name) => {
    if (!confirm(`Mark ${customer_name}'s loan as DEFAULTED? This cannot be undone easily.`)) return;
    setActing(loan_id);
    try {
      await api.patch(`/overdue/${loan_id}/default`);
      fetchOverdue();
    } catch (err) {
      alert('Failed to update loan status');
    } finally {
      setActing(null);
    }
  };

  const handleRestructure = async (loan_id, customer_name) => {
    if (!confirm(`Mark ${customer_name}'s loan as RESTRUCTURED?`)) return;
    setActing(loan_id);
    try {
      await api.patch(`/overdue/${loan_id}/restructure`);
      fetchOverdue();
    } catch (err) {
      alert('Failed to update loan status');
    } finally {
      setActing(null);
    }
  };

  const totalOverdueAmount = overdue.reduce((sum, o) => sum + parseFloat(o.amount_due), 0);
  const uniqueLoans = [...new Set(overdue.map(o => o.loan_id))].length;

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Checking overdue loans...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
          Overdue Management
        </h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Monitor and action overdue loan repayments
        </p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: 'var(--danger)', opacity: 0.12 }} />
          <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>Overdue Payments</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: overdue.length > 0 ? 'var(--danger)' : 'var(--emerald)' }}>{overdue.length}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{uniqueLoans} loan{uniqueLoans !== 1 ? 's' : ''} affected</div>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: 'var(--danger)', opacity: 0.12 }} />
          <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>Total At Risk</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: totalOverdueAmount > 0 ? 'var(--danger)' : 'var(--emerald)' }}>
            GHS {totalOverdueAmount.toLocaleString()}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Overdue amount</div>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: overdue.length === 0 ? 'var(--emerald)' : 'var(--gold)', opacity: 0.12 }} />
          <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>Portfolio Health</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: overdue.length === 0 ? 'var(--emerald)' : 'var(--gold)' }}>
            {overdue.length === 0 ? 'Excellent' : overdue.length < 3 ? 'Fair' : 'At Risk'}
          </div>
          <div style={{ fontSize: 11, color: overdue.length === 0 ? 'var(--emerald)' : 'var(--gold)', marginTop: 6, fontWeight: 500 }}>
            {overdue.length === 0 ? 'All payments current ✓' : 'Action required'}
          </div>
        </div>
      </div>

      {/* Overdue Table */}
      {overdue.length === 0 ? (
        <Glass style={{ textAlign: 'center', padding: '64px 20px' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>✅</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
            No Overdue Payments
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            All loan repayments are current. Great portfolio health!
          </div>
        </Glass>
      ) : (
        <Glass style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Overdue Repayments</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Take action on each overdue loan</div>
            </div>
            <Badge label={`${overdue.length} overdue`} type="red" />
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                {['Customer', 'Phone', 'Business', 'Due Date', 'Amount Due', 'Days Overdue', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {overdue.map((o, i) => (
                <tr key={o.schedule_id}
                  style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--danger)', flexShrink: 0 }}>
                        {o.customer_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{o.customer_name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{o.customer_phone}</td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{o.business_name || '—'}</td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{new Date(o.due_date).toLocaleDateString()}</td>
                  <td style={{ padding: '14px 20px', color: urgencyColor(parseInt(o.days_overdue)), fontWeight: 700 }}>
                    GHS {parseFloat(o.amount_due).toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px' }}>{urgencyBadge(parseInt(o.days_overdue))}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => handleRestructure(o.loan_id, o.customer_name)}
                        disabled={acting === o.loan_id}
                        style={{ background: 'rgba(99,102,241,0.12)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, padding: '5px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                      >
                        Restructure
                      </button>
                      <button
                        onClick={() => handleDefault(o.loan_id, o.customer_name)}
                        disabled={acting === o.loan_id}
                        style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)', borderRadius: 8, padding: '5px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                      >
                        Default
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Glass>
      )}
    </div>
  );
}