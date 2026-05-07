import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  };
  return <span style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, fontWeight: 500, ...styles[type] }}>{label}</span>;
};

const Label = ({ children }) => (
  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{children}</div>
);

const emptyForm = {
  full_name: '', phone: '', email: '',
  ghana_card_number: '', address: '',
  business_name: '', business_type: ''
};

export default function Customers() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [search, setSearch] = useState('');
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchCustomers = () => {
    api.get('/customers').then(res => {
      setCustomers(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const openEdit = (customer) => {
    setEditingCustomer(customer);
    setForm({
      full_name: customer.full_name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      ghana_card_number: customer.ghana_card_number || '',
      address: customer.address || '',
      business_name: customer.business_name || '',
      business_type: customer.business_type || ''
    });
    setPhotoPreview(customer.ghana_card_photo_url || null);
    setPhotoFile(null);
    setShowForm(true);
  };

  const openNew = () => {
    setEditingCustomer(null);
    setForm(emptyForm);
    setPhotoFile(null);
    setPhotoPreview(null);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setForm(emptyForm);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // STEP 1: Save customer as JSON (fast, no file upload)
      const payload = {
        ...form,
        full_name: form.full_name,
        phone: form.phone,
        email: form.email || null,
        ghana_card_number: form.ghana_card_number || null,
        address: form.address || null,
        business_name: form.business_name || null,
        business_type: form.business_type || null,
      };

      if (editingCustomer) {
        payload.modified_by = user?.id || null;
        // Keep existing photo URL if no new photo selected
        if (!photoFile && photoPreview) {
          payload.ghana_card_photo_url = photoPreview;
        }
      } else {
        payload.created_by = user?.id || null;
      }

      let savedCustomer;
      if (editingCustomer) {
        const res = await api.put(`/customers/${editingCustomer.id}`, payload);
        savedCustomer = res.data;
      } else {
        const res = await api.post('/customers', payload);
        savedCustomer = res.data;
      }

      // STEP 2: If photo selected, upload it separately (non-blocking)
      if (photoFile && savedCustomer?.id) {
        setSubmitting(false);
        setUploadingPhoto(true);
        try {
          const formData = new FormData();
          formData.append('ghana_card_photo', photoFile);
          formData.append('modified_by', user?.id || '');
          // Keep all existing fields to avoid overwriting them
          formData.append('full_name', savedCustomer.full_name);
          formData.append('phone', savedCustomer.phone);
          formData.append('email', savedCustomer.email || '');
          formData.append('ghana_card_number', savedCustomer.ghana_card_number || '');
          formData.append('address', savedCustomer.address || '');
          formData.append('business_name', savedCustomer.business_name || '');
          formData.append('business_type', savedCustomer.business_type || '');

          await api.put(`/customers/${savedCustomer.id}/photo`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000
          });
        } catch (photoErr) {
          console.warn('Photo upload failed but customer was saved:', photoErr.message);
          // Don't show error — customer already saved successfully
        } finally {
          setUploadingPhoto(false);
        }
      }

      handleClose();
      fetchCustomers();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save customer');
    } finally {
      setSubmitting(false);
      setUploadingPhoto(false);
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
    <div style={{ maxWidth: 1200 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Customers</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{customers.length} registered borrowers</p>
        </div>
        <button
          onClick={showForm ? handleClose : openNew}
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

      {/* Photo uploading banner */}
      {uploadingPhoto && (
        <div style={{
          background: 'var(--gold-bg)', border: '1px solid var(--gold-border)',
          borderRadius: 10, padding: '10px 16px', marginBottom: 16,
          fontSize: 12, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 8
        }}>
          <div style={{ width: 14, height: 14, border: '2px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Uploading Ghana Card photo in background...
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <Glass style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
            {editingCustomer ? `Editing — ${editingCustomer.full_name}` : 'New Customer'}
          </div>

          {editingCustomer && (
            <div style={{ display: 'flex', gap: 16, padding: '10px 0', marginBottom: 8 }}>
              {editingCustomer.created_by_name && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Created by <span style={{ color: 'var(--gold)' }}>{editingCustomer.created_by_name}</span>
                </span>
              )}
              {editingCustomer.modified_by_name && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Last edited by <span style={{ color: 'var(--gold)' }}>{editingCustomer.modified_by_name}</span>
                </span>
              )}
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Editing as <span style={{ color: 'var(--emerald)' }}>{user?.full_name}</span>
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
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

              <div style={{ gridColumn: '1 / -1' }}>
                <Label>Ghana Card Photo (ID Document)</Label>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px dashed rgba(201,168,76,0.4)', borderRadius: 10, padding: '12px', cursor: 'pointer', color: 'var(--text-secondary)', width: '100%' }}
                    />
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                      Customer will be saved first, then the photo uploads in the background. Max 5MB. JPG or PNG.
                    </p>
                  </div>
                  {photoPreview && (
                    <div style={{ flexShrink: 0 }}>
                      <img
                        src={photoPreview}
                        alt="Ghana Card Preview"
                        style={{ width: 160, height: 100, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--gold-border)' }}
                      />
                      <button
                        type="button"
                        onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                        style={{ display: 'block', width: '100%', marginTop: 6, background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)', borderRadius: 6, padding: '4px', fontSize: 11, cursor: 'pointer' }}
                      >
                        Remove Photo
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingPhoto}
              style={{
                background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
                color: '#0F1117', border: 'none', borderRadius: 10,
                padding: '10px 24px', fontSize: 13, fontWeight: 600,
                cursor: (submitting || uploadingPhoto) ? 'not-allowed' : 'pointer',
                opacity: (submitting || uploadingPhoto) ? 0.7 : 1
              }}
            >
              {submitting ? 'Saving...' : editingCustomer ? 'Save Changes' : 'Save Customer'}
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
              {['Customer', 'Phone', 'Business', 'Type', 'Ghana Card', 'Added By', ''].map(h => (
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
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{c.phone}</td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>{c.business_name || '—'}</td>
                  <td style={{ padding: '14px 20px' }}>
                    {c.business_type ? <Badge label={c.business_type} type="gold" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {c.ghana_card_photo_url ? (
                      <a href={c.ghana_card_photo_url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                        <Badge label="📷 View ID" type="green" />
                      </a>
                    ) : c.ghana_card_number ? (
                      <Badge label={c.ghana_card_number} type="gray" />
                    ) : (
                      <span style={{ color: 'var(--danger)', fontSize: 11 }}>⚠ No ID</span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.created_by_name || '—'}</div>
                    {c.modified_by_name && (
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>edited by {c.modified_by_name}</div>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => openEdit(c)}
                        style={{ background: 'var(--gold-bg)', color: 'var(--gold)', border: '1px solid var(--gold-border)', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => navigate(`/customers/${c.id}/history`)}
                        style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', border: '1px solid var(--border-glass)', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                      >
                        History
                      </button>
                    </div>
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