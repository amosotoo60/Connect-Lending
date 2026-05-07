import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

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
    gray: { background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' },
  };
  return (
    <span style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, fontWeight: 500, ...styles[type] }}>
      {label}
    </span>
  );
};

const Label = ({ children }) => (
  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{children}</div>
);

export default function Customers() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '',
    ghana_card_number: '', address: '',
    business_name: '', business_type: ''
  });

  const fetchCustomers = () => {
    api.get('/customers').then(res => { setCustomers(res.data); setLoading(false); });
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/customers', form);
      setForm({ full_name: '', phone: '', email: '', ghana_card_number: '', address: '', business_name: '', business_type: '' });
      setShowForm(false);
      fetchCustomers();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create customer');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = customers.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    (c.business_name || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading customers...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Customers</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{customers.length} registered borrowers</p>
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
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      </div>

      {/* Add Customer Form */}
      {showForm && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
            New Customer
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <Label>Full Name *</Label>
                <input name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Kofi Mensah" />
              </div>
              <div>
                <Label>Phone *</Label>
                <input name="phone" value={form.phone} onChange={handleChange} required placeholder="+233241234567" />
              </div>
              <div>
                <Label>Email</Label>
                <input name="email" value={form.email} onChange={handleChange} type="email" placeholder="kofi@example.com" />
              </div>
              <div>
                <Label>Ghana Card Number</Label>
                <input name="ghana_card_number" value={form.ghana_card_number} onChange={handleChange} placeholder="GHA-123456789" />
              </div>
              <div>
                <Label>Address</Label>
                <input name="address" value={form.address} onChange={handleChange} placeholder="Accra, Ghana" />
              </div>
              <div>
                <Label>Business Name</Label>
                <input name="business_name" value={form.business_name} onChange={handleChange} placeholder="Kofi Traders" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Business Type</Label>
                <select name="business_type" value={form.business_type} onChange={handleChange}>
                  <option value="">Select type...</option>
                  {['Retail', 'Trading', 'Food & Beverage', 'Agriculture', 'Transport', 'Services', 'Manufacturing', 'Individual', 'Other'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              style={{
                background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
                color: '#0F1117', border: 'none', borderRadius: 10,
                padding: '10px 24px', fontSize: 13, fontWeight: 600,
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1
              }}
            >
              {submitting ? 'Saving...' : 'Save Customer'}
            </button>
          </form>
        </Glass>
      )}

      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input
          placeholder="Search by name, phone or business..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
      </div>

      {/* Table */}
      <Glass style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {/* Added empty header for the View History column */}
              {['Customer', 'Phone', 'Business', 'Type', 'Location', 'Joined', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: 13 }}>
                  {search ? 'No customers match your search' : 'No customers yet — add your first one!'}
                </td>
              </tr>
            ) : (
              filtered.map((c, i) => (
                <tr
                  key={c.id}
                  style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Customer Name + Avatar */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gold-bg)', border: '1px solid var(--gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--gold)', flexShrink: 0 }}>
                        {c.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.full_name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.email || '—'}</div>
                      </div>
                    </div>
                  </td>

                  {/* Phone */}
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{c.phone}</td>

                  {/* Business */}
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{c.business_name || '—'}</td>

                  {/* Type */}
                  <td style={{ padding: '14px 20px' }}>
                    {c.business_type ? <Badge label={c.business_type} type="gold" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>

                  {/* Location */}
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{c.address || '—'}</td>

                  {/* Joined */}
                  <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: 12 }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>

                  {/* View History Button */}
                  <td style={{ padding: '14px 20px' }}>
                    <button
                      onClick={() => navigate(`/customers/${c.id}/history`)}
                      style={{ background: 'var(--gold-bg)', color: 'var(--gold)', border: '1px solid var(--gold-border)', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                    >
                      View History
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