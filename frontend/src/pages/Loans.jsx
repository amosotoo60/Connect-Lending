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

const Label = ({ children }) => (
  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{children}</div>
);

const statusBadge = (status) => {
  if (status === 'active') return <Badge label="Active" type="gold" />;
  if (status === 'paid') return <Badge label="Paid" type="green" />;
  if (status === 'defaulted') return <Badge label="Defaulted" type="red" />;
  return <Badge label="Restructured" type="purple" />;
};

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [form, setForm] = useState({
    customer_id: '', amount: '', interest_rate: '',
    interest_type: 'flat', term_months: '',
    disbursement_date: '', notes: ''
  });

  const fetchLoans = () => {
    api.get('/loans').then(res => { setLoans(res.data); setLoading(false); });
  };

  useEffect(() => {
    fetchLoans();
    api.get('/customers').then(res => setCustomers(res.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/loans', form);
      setForm({ customer_id: '', amount: '', interest_rate: '', interest_type: 'flat', term_months: '', disbursement_date: '', notes: '' });
      setShowForm(false);
      fetchLoans();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create loan');
    } finally {
      setSubmitting(false);
    }
  };

  const viewSchedule = async (loan) => {
    if (selectedLoan?.id === loan.id) { setSelectedLoan(null); setSchedule([]); return; }
    setSelectedLoan(loan);
    const res = await api.get(`/repayments/loan/${loan.id}`);
    setSchedule(res.data);
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading loans...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Loans</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{loans.length} total loans issued</p>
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
          {showForm ? 'Cancel' : '+ New Loan'}
        </button>
      </div>

      {/* New Loan Form */}
      {showForm && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
            Create New Loan
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Customer *</Label>
                <select name="customer_id" value={form.customer_id} onChange={handleChange} required>
                  <option value="">Select customer...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} — {c.phone}</option>)}
                </select>
              </div>
              <div>
                <Label>Loan Amount (GHS) *</Label>
                <input name="amount" value={form.amount} onChange={handleChange} required type="number" placeholder="5000" />
              </div>
              <div>
                <Label>Interest Rate (%) *</Label>
                <input name="interest_rate" value={form.interest_rate} onChange={handleChange} required type="number" step="0.01" placeholder="5" />
              </div>
              <div>
                <Label>Interest Type *</Label>
                <select name="interest_type" value={form.interest_type} onChange={handleChange}>
                  <option value="flat">Flat Rate</option>
                  <option value="reducing">Reducing Balance</option>
                </select>
              </div>
              <div>
                <Label>Term (Months) *</Label>
                <input name="term_months" value={form.term_months} onChange={handleChange} required type="number" placeholder="6" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Disbursement Date *</Label>
                <input name="disbursement_date" value={form.disbursement_date} onChange={handleChange} required type="date" style={{ maxWidth: 240 }} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Notes</Label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Any notes about this loan..." style={{ resize: 'vertical' }} />
              </div>
            </div>
            <button
              type="submit" disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C96A)', color: '#0F1117', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 13, fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Creating...' : 'Create Loan'}
            </button>
          </form>
        </Glass>
      )}

      {/* Loans Table */}
      <Glass style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {['Customer', 'Amount', 'Interest', 'Term', 'Disbursed', 'Due Date', 'Status', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loans.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>No loans yet — create your first one!</td></tr>
            ) : (
              loans.map((loan, i) => (
                <>
                  <tr key={loan.id}
                    style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '14px 20px', fontWeight: 600, color: 'var(--text-primary)' }}>{loan.customer_name}</td>
                    <td style={{ padding: '14px 20px', color: 'var(--gold)', fontWeight: 600 }}>GHS {parseFloat(loan.amount).toLocaleString()}</td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{loan.interest_rate}% <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>({loan.interest_type})</span></td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{loan.term_months}mo</td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{new Date(loan.disbursement_date).toLocaleDateString()}</td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{new Date(loan.due_date).toLocaleDateString()}</td>
                    <td style={{ padding: '14px 20px' }}>{statusBadge(loan.status)}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <button
                        onClick={() => viewSchedule(loan)}
                        style={{ background: 'var(--gold-bg)', color: 'var(--gold)', border: '1px solid var(--gold-border)', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                      >
                        {selectedLoan?.id === loan.id ? 'Hide' : 'Schedule'}
                      </button>
                    </td>
                  </tr>

                  {/* Repayment Schedule */}
                  {selectedLoan?.id === loan.id && (
                    <tr key={`${loan.id}-schedule`}>
                      <td colSpan={8} style={{ padding: '0 20px 20px', background: 'rgba(201,168,76,0.03)' }}>
                        <div style={{ borderTop: '1px solid var(--gold-border)', paddingTop: 16 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gold)', marginBottom: 12 }}>
                            Repayment Schedule — {loan.customer_name}
                          </div>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                            <thead>
                              <tr>
                                {['#', 'Due Date', 'Amount Due', 'Status'].map(h => (
                                  <th key={h} style={{ textAlign: 'left', padding: '0 0 8px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {schedule.map((s, idx) => {
                                const overdue = new Date(s.due_date) < new Date() && s.status === 'pending';
                                return (
                                  <tr key={s.id} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                    <td style={{ padding: '8px 0', color: 'var(--text-muted)' }}>{idx + 1}</td>
                                    <td style={{ padding: '8px 0', color: 'var(--text-secondary)' }}>{new Date(s.due_date).toLocaleDateString()}</td>
                                    <td style={{ padding: '8px 0', color: 'var(--text-primary)', fontWeight: 600 }}>GHS {parseFloat(s.amount_due).toLocaleString()}</td>
                                    <td style={{ padding: '8px 0' }}>
                                      <Badge
                                        label={s.status === 'paid' ? 'Paid' : overdue ? 'Overdue' : 'Pending'}
                                        type={s.status === 'paid' ? 'green' : overdue ? 'red' : 'gray'}
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </Glass>
    </div>
  );
}