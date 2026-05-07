import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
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

const Label = ({ children }) => (
  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{children}</div>
);

const MetricCard = ({ title, value, sub, color = 'var(--gold)' }) => (
  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: color, opacity: 0.12 }} />
    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>{title}</div>
    <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color, marginTop: 6, fontWeight: 500 }}>{sub}</div>}
  </div>
);

const CATEGORIES = [
  'Operations', 'Travel', 'Marketing', 'Office',
  'Staff', 'Technology', 'Legal', 'Other'
];

const categoryColors = {
  Operations: 'gold',
  Travel: 'purple',
  Marketing: 'green',
  Office: 'gray',
  Staff: 'gold',
  Technology: 'purple',
  Legal: 'red',
  Other: 'gray'
};

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({
    title: '', amount: '', category: '',
    expense_date: '', notes: ''
  });

  const fetchAll = async () => {
    const [expRes, sumRes] = await Promise.all([
      api.get('/expenses'),
      api.get('/expenses/summary')
    ]);
    setExpenses(expRes.data);
    setSummary(sumRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/expenses', form);
      setForm({ title: '', amount: '', category: '', expense_date: '', notes: '' });
      setShowForm(false);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to record expense');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    setDeleting(id);
    try {
      await api.delete(`/expenses/${id}`);
      fetchAll();
    } catch (err) {
      alert('Failed to delete expense');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading expenses...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
            Expenses Tracker
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Track business costs and calculate true net profit
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: showForm ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg, #C9A84C, #E8C96A)',
            color: showForm ? 'var(--text-secondary)' : '#0F1117',
            border: 'none', borderRadius: 10, padding: '10px 20px',
            fontSize: 13, fontWeight: 600, cursor: 'pointer'
          }}
        >
          {showForm ? 'Cancel' : '+ Log Expense'}
        </button>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <MetricCard
          title="Total Collected"
          value={`GHS ${summary.total_collected.toLocaleString()}`}
          sub="Revenue from loans"
          color="var(--emerald)"
        />
        <MetricCard
          title="Total Expenses"
          value={`GHS ${summary.total_expenses.toLocaleString()}`}
          sub="Business costs"
          color="var(--danger)"
        />
        <MetricCard
          title="Gross Profit"
          value={`GHS ${summary.gross_profit.toLocaleString()}`}
          sub="Before expenses"
          color={summary.gross_profit >= 0 ? 'var(--emerald)' : 'var(--danger)'}
        />
        <MetricCard
          title="Net Profit"
          value={`GHS ${summary.net_profit.toLocaleString()}`}
          sub={summary.net_profit >= 0 ? 'After all costs ✓' : 'Still in deficit'}
          color={summary.net_profit >= 0 ? 'var(--emerald)' : 'var(--danger)'}
        />
      </div>

      {/* Add Expense Form */}
      {showForm && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
            Log New Expense
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <Label>Title *</Label>
                <input name="title" value={form.title} onChange={handleChange} required placeholder="Office rent, Travel to Accra..." />
              </div>
              <div>
                <Label>Amount (GHS) *</Label>
                <input name="amount" value={form.amount} onChange={handleChange} required type="number" step="0.01" placeholder="500" />
              </div>
              <div>
                <Label>Category *</Label>
                <select name="category" value={form.category} onChange={handleChange} required>
                  <option value="">Select category...</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Date *</Label>
                <input name="expense_date" value={form.expense_date} onChange={handleChange} required type="date" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Notes</Label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Any details about this expense..." style={{ resize: 'vertical' }} />
              </div>
            </div>
            <button
              type="submit" disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C96A)', color: '#0F1117', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 13, fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Saving...' : 'Save Expense'}
            </button>
          </form>
        </Glass>
      )}

      {/* Charts + Category Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 20 }}>

        {/* Monthly Expenses Chart */}
        <Glass>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Monthly Expenses</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>Business costs over time</div>
          {summary.by_month.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={summary.by_month}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1A1E2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }}
                  formatter={(v) => [`GHS ${parseFloat(v).toLocaleString()}`, 'Expenses']}
                />
                <Bar dataKey="total" fill="#EF4444" radius={[6, 6, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No expense data yet
            </div>
          )}
        </Glass>

        {/* By Category */}
        <Glass>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>By Category</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>Spending breakdown</div>
          {summary.by_category.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 140, color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {summary.by_category.map(cat => {
                const pct = summary.total_expenses > 0 ? ((parseFloat(cat.total) / summary.total_expenses) * 100).toFixed(0) : 0;
                return (
                  <div key={cat.category}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{cat.category}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>GHS {parseFloat(cat.total).toLocaleString()}</span>
                    </div>
                    <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)' }}>
                      <div style={{ height: '100%', borderRadius: 2, background: 'var(--gold)', width: `${pct}%`, transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Glass>
      </div>

      {/* Expenses Table */}
      <Glass style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>All Expenses</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{expenses.length} recorded</div>
          </div>
          <Badge label={`GHS ${summary.total_expenses.toLocaleString()} total`} type="red" />
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {['Title', 'Category', 'Amount', 'Date', 'Notes', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>
                  No expenses logged yet — start tracking your business costs!
                </td>
              </tr>
            ) : (
              expenses.map((e, i) => (
                <tr key={e.id}
                  style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                  onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '13px 20px', fontWeight: 600, color: 'var(--text-primary)' }}>{e.title}</td>
                  <td style={{ padding: '13px 20px' }}>
                    <Badge label={e.category} type={categoryColors[e.category] || 'gray'} />
                  </td>
                  <td style={{ padding: '13px 20px', color: 'var(--danger)', fontWeight: 700 }}>
                    GHS {parseFloat(e.amount).toLocaleString()}
                  </td>
                  <td style={{ padding: '13px 20px', color: 'var(--text-secondary)', fontSize: 12 }}>
                    {new Date(e.expense_date).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '13px 20px', color: 'var(--text-muted)', fontSize: 12 }}>{e.notes || '—'}</td>
                  <td style={{ padding: '13px 20px' }}>
                    <button
                      onClick={() => handleDelete(e.id)}
                      disabled={deleting === e.id}
                      style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)', borderRadius: 8, padding: '5px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer', opacity: deleting === e.id ? 0.5 : 1 }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Glass>
    </div>
  );
}