import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Glass = ({ children, style = {} }) => (
  <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: 16, padding: '24px', backdropFilter: 'blur(8px)', ...style }}>
    {children}
  </div>
);

const Label = ({ children }) => (
  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{children}</div>
);

const SectionTitle = ({ children }) => (
  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
    {children}
  </div>
);

export default function Settings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.get('/settings').then(res => {
      setSettings(res.data);
      setForm(res.data);
      setLoading(false);
    });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border-glass)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading settings...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 800 }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Settings</h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Manage your ConnectLending business configuration</p>
      </div>

      <form onSubmit={handleSubmit}>

        {/* Business Info */}
        <Glass style={{ marginBottom: 16 }}>
          <SectionTitle>Business Information</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Label>Business Name</Label>
              <input name="business_name" value={form.business_name || ''} onChange={handleChange} placeholder="ConnectLending" />
            </div>
            <div>
              <Label>Business Email</Label>
              <input name="business_email" value={form.business_email || ''} onChange={handleChange} type="email" placeholder="info@connectlending.com" />
            </div>
            <div>
              <Label>Business Phone</Label>
              <input name="business_phone" value={form.business_phone || ''} onChange={handleChange} placeholder="+233000000000" />
            </div>
            <div>
              <Label>Business Address</Label>
              <input name="business_address" value={form.business_address || ''} onChange={handleChange} placeholder="Accra, Ghana" />
            </div>
          </div>
        </Glass>

        {/* Loan Defaults */}
        <Glass style={{ marginBottom: 16 }}>
          <SectionTitle>Loan Defaults</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div>
              <Label>Default Interest Rate (%)</Label>
              <input name="default_interest_rate" value={form.default_interest_rate || ''} onChange={handleChange} type="number" step="0.01" placeholder="5" />
            </div>
            <div>
              <Label>Default Loan Term (Months)</Label>
              <input name="default_loan_term" value={form.default_loan_term || ''} onChange={handleChange} type="number" placeholder="6" />
            </div>
            <div>
              <Label>Default Interest Type</Label>
              <select name="default_interest_type" value={form.default_interest_type || 'flat'} onChange={handleChange}>
                <option value="flat">Flat Rate</option>
                <option value="reducing">Reducing Balance</option>
              </select>
            </div>
          </div>
        </Glass>

        {/* Account Info */}
        <Glass style={{ marginBottom: 24 }}>
          <SectionTitle>Account Information</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Label>Logged In As</Label>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)' }}>
                {user?.full_name}
              </div>
            </div>
            <div>
              <Label>Role</Label>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--gold)' }}>
                {user?.role}
              </div>
            </div>
            <div>
              <Label>Email</Label>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
                {user?.email}
              </div>
            </div>
            <div>
              <Label>Currency</Label>
              <select name="currency" value={form.currency || 'GHS'} onChange={handleChange}>
                <option value="GHS">GHS — Ghana Cedi</option>
                <option value="USD">USD — US Dollar</option>
                <option value="NGN">NGN — Nigerian Naira</option>
                <option value="KES">KES — Kenyan Shilling</option>
              </select>
            </div>
          </div>
        </Glass>

        {/* Save Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
              color: '#0F1117', border: 'none', borderRadius: 10,
              padding: '12px 32px', fontSize: 14, fontWeight: 700,
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1
            }}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {saved && (
            <span style={{ fontSize: 13, color: 'var(--emerald)', fontWeight: 500 }}>
              ✓ Settings saved successfully
            </span>
          )}
        </div>
      </form>
    </div>
  );
}