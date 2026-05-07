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
    gray: { background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' },
    purple: { background: 'rgba(99,102,241,0.12)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)' },
  };
  return <span style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, fontWeight: 500, ...styles[type] }}>{label}</span>;
};

const Label = ({ children }) => (
  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{children}</div>
);

const methodBadge = (method) => {
  if (method === 'mobile_money') return <Badge label="Mobile Money" type="green" />;
  if (method === 'bank_transfer') return <Badge label="Bank Transfer" type="purple" />;
  if (method === 'cheque') return <Badge label="Cheque" type="gold" />;
  return <Badge label="Cash" type="gray" />;
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    loan_id: '', customer_id: '', amount_paid: '',
    payment_date: '', payment_method: 'cash',
    reference_number: '', notes: ''
  });

  const fetchPayments = () => {
    api.get('/payments').then(res => { setPayments(res.data); setLoading(false); });
  };

  useEffect(() => {
    fetchPayments();
    api.get('/loans').then(res => setLoans(res.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLoanSelect = (e) => {
    const loan_id = e.target.value;
    const selected = loans.find(l => l.id === loan_id);
    setForm({ ...form, loan_id, customer_id: selected ? selected.customer_id : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/payments', form);
      setForm({ loan_id: '', customer_id: '', amount_paid: '', payment_date: '', payment_method: 'cash', reference_number: '', notes: '' });
      setShowForm(false);
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const totalCollected = payments.reduce((sum, p) => sum + parseFloat(p.amount_paid), 0);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading payments...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Payments</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {payments.length} payments — <span style={{ color: 'var(--emerald)' }}>GHS {totalCollected.toLocaleString()} total collected</span>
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
          {showForm ? 'Cancel' : '+ Record Payment'}
        </button>
      </div>

      {/* Record Payment Form */}
      {showForm && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
            Record New Payment
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Select Active Loan *</Label>
                <select name="loan_id" value={form.loan_id} onChange={handleLoanSelect} required>
                  <option value="">Select a loan...</option>
                  {loans.filter(l => l.status === 'active').map(l => (
                    <option key={l.id} value={l.id}>
                      {l.customer_name} — GHS {parseFloat(l.amount).toLocaleString()} ({l.term_months} months)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Amount Paid (GHS) *</Label>
                <input name="amount_paid" value={form.amount_paid} onChange={handleChange} required type="number" step="0.01" placeholder="854.17" />
              </div>
              <div>
                <Label>Payment Date *</Label>
                <input name="payment_date" value={form.payment_date} onChange={handleChange} required type="date" />
              </div>
              <div>
                <Label>Payment Method *</Label>
                <select name="payment_method" value={form.payment_method} onChange={handleChange}>
                  <option value="cash">Cash</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div>
                <Label>Reference Number</Label>
                <input name="reference_number" value={form.reference_number} onChange={handleChange} placeholder="TXN-123456 (optional)" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Notes</Label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Any notes about this payment..." style={{ resize: 'vertical' }} />
              </div>
            </div>
            <button
              type="submit" disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C96A)', color: '#0F1117', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 13, fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Recording...' : 'Record Payment'}
            </button>
          </form>
        </Glass>
      )}

      {/* Payments Table */}
      <Glass style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {['Customer', 'Amount Paid', 'Method', 'Reference', 'Date', 'Notes'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>No payments recorded yet.</td></tr>
            ) : (
              payments.map((p, i) => (
                <tr key={p.id}
                  style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--emerald-bg)', border: '1px solid var(--emerald-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--emerald)', flexShrink: 0 }}>
                        {p.customer_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.customer_name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', color: 'var(--emerald)', fontWeight: 700, fontSize: 14 }}>
                    GHS {parseFloat(p.amount_paid).toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px' }}>{methodBadge(p.payment_method)}</td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: 12 }}>{p.reference_number || '—'}</td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: 12 }}>{new Date(p.payment_date).toLocaleDateString()}</td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: 12 }}>{p.notes || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Glass>
    </div>
  );
}