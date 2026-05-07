import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

const statusBadge = (status) => {
  if (status === 'active') return <Badge label="Active" type="gold" />;
  if (status === 'paid') return <Badge label="Paid" type="green" />;
  if (status === 'defaulted') return <Badge label="Defaulted" type="red" />;
  return <Badge label="Restructured" type="purple" />;
};

const methodBadge = (method) => {
  if (method === 'mobile_money') return <Badge label="Mobile Money" type="green" />;
  if (method === 'bank_transfer') return <Badge label="Bank Transfer" type="purple" />;
  if (method === 'cheque') return <Badge label="Cheque" type="gold" />;
  return <Badge label="Cash" type="gray" />;
};

export default function CustomerHistory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('loans');

  useEffect(() => {
    api.get(`/customers/${id}/history`).then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => navigate('/customers'));
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading customer history...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const { customer, stats, loans, payments } = data;
  const initials = customer.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Back Button */}
      <button
        onClick={() => navigate('/customers')}
        style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', border: '1px solid var(--border-glass)', borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 500, cursor: 'pointer', marginBottom: 24 }}
      >
        ← Back to Customers
      </button>

      {/* Customer Profile Card */}
      <Glass style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--gold-bg)', border: '2px solid var(--gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'var(--gold)', flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{customer.full_name}</h2>
              <span style={{ fontSize: 12, padding: '3px 12px', borderRadius: 20, fontWeight: 700, background: 'rgba(255,255,255,0.06)', color: stats.credit_color, border: `1px solid ${stats.credit_color}44` }}>
                {stats.credit_score} Credit
              </span>
            </div>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {[
                { label: 'Phone', value: customer.phone },
                { label: 'Email', value: customer.email || '—' },
                { label: 'Ghana Card', value: customer.ghana_card_number || '—' },
                { label: 'Business', value: customer.business_name || '—' },
                { label: 'Type', value: customer.business_type || '—' },
                { label: 'Location', value: customer.address || '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Glass>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { title: 'Total Borrowed', value: `GHS ${stats.total_borrowed.toLocaleString()}`, color: 'var(--gold)' },
          { title: 'Total Paid', value: `GHS ${stats.total_paid.toLocaleString()}`, color: 'var(--emerald)' },
          { title: 'Outstanding', value: `GHS ${stats.total_outstanding.toLocaleString()}`, color: stats.total_outstanding > 0 ? 'var(--gold)' : 'var(--emerald)' },
          { title: 'Loan Count', value: `${stats.total_loans} loans`, color: 'var(--gold)' },
        ].map(card => (
          <div key={card.title} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: card.color, opacity: 0.12 }} />
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>{card.title}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{card.value}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {card.title === 'Loan Count' && (
                <>
                  <Badge label={`${stats.active_loans} active`} type="gold" />
                  <Badge label={`${stats.paid_loans} paid`} type="green" />
                  {stats.defaulted_loans > 0 && <Badge label={`${stats.defaulted_loans} defaulted`} type="red" />}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Repayment Progress Bar */}
      {stats.total_borrowed > 0 && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Repayment Progress</span>
            <span style={{ fontSize: 13, color: 'var(--emerald)', fontWeight: 600 }}>
              {((stats.total_paid / stats.total_borrowed) * 100).toFixed(1)}% paid
            </span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)' }}>
            <div style={{
              height: '100%', borderRadius: 4,
              background: 'linear-gradient(90deg, #C9A84C, #10B981)',
              width: `${Math.min((stats.total_paid / stats.total_borrowed) * 100, 100)}%`,
              transition: 'width 0.8s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>GHS {stats.total_paid.toLocaleString()} paid</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>GHS {stats.total_borrowed.toLocaleString()} total</span>
          </div>
        </Glass>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: 'var(--bg-card)', borderRadius: 12, padding: 4, width: 'fit-content', border: '1px solid var(--border-subtle)' }}>
        {[
          { key: 'loans', label: `Loans (${loans.length})` },
          { key: 'payments', label: `Payments (${payments.length})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              background: activeTab === tab.key ? 'linear-gradient(135deg, #C9A84C, #E8C96A)' : 'transparent',
              color: activeTab === tab.key ? '#0F1117' : 'var(--text-secondary)',
              border: 'none', borderRadius: 8, padding: '8px 20px',
              fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loans Tab */}
      {activeTab === 'loans' && (
        <Glass style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                {['Amount', 'Interest', 'Term', 'Disbursed', 'Total Paid', 'Outstanding', 'Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loans.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>No loans yet</td></tr>
              ) : (
                loans.map((loan, i) => {
                  const outstanding = Math.max(parseFloat(loan.total_expected) - parseFloat(loan.total_paid), 0);
                  return (
                    <tr key={loan.id}
                      style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '13px 20px', color: 'var(--gold)', fontWeight: 700 }}>GHS {parseFloat(loan.amount).toLocaleString()}</td>
                      <td style={{ padding: '13px 20px', color: 'var(--text-secondary)' }}>{loan.interest_rate}% ({loan.interest_type})</td>
                      <td style={{ padding: '13px 20px', color: 'var(--text-secondary)' }}>{loan.term_months} months</td>
                      <td style={{ padding: '13px 20px', color: 'var(--text-secondary)' }}>{new Date(loan.disbursement_date).toLocaleDateString()}</td>
                      <td style={{ padding: '13px 20px', color: 'var(--emerald)', fontWeight: 600 }}>GHS {parseFloat(loan.total_paid).toLocaleString()}</td>
                      <td style={{ padding: '13px 20px', color: outstanding > 0 ? 'var(--danger)' : 'var(--emerald)', fontWeight: 600 }}>GHS {outstanding.toLocaleString()}</td>
                      <td style={{ padding: '13px 20px' }}>{statusBadge(loan.status)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </Glass>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <Glass style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                {['Amount Paid', 'Method', 'Reference', 'Date', 'Notes'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>No payments yet</td></tr>
              ) : (
                payments.map((p, i) => (
                  <tr key={p.id}
                    style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '13px 20px', color: 'var(--emerald)', fontWeight: 700, fontSize: 14 }}>GHS {parseFloat(p.amount_paid).toLocaleString()}</td>
                    <td style={{ padding: '13px 20px' }}>{methodBadge(p.payment_method)}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--text-muted)', fontSize: 12 }}>{p.reference_number || '—'}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--text-secondary)', fontSize: 12 }}>{new Date(p.payment_date).toLocaleDateString()}</td>
                    <td style={{ padding: '13px 20px', color: 'var(--text-muted)', fontSize: 12 }}>{p.notes || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Glass>
      )}
    </div>
  );
}