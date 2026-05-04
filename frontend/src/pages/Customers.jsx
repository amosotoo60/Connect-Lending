import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    ghana_card_number: '',
    address: '',
    business_name: '',
    business_type: ''
  });

  const fetchCustomers = () => {
    api.get('/customers').then(res => {
      setCustomers(res.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/customers', form);
      setForm({
        full_name: '',
        phone: '',
        email: '',
        ghana_card_number: '',
        address: '',
        business_name: '',
        business_type: ''
      });
      setShowForm(false);
      fetchCustomers();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create customer');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center mt-20 text-gray-400">Loading customers...</p>;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Customers</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition"
        >
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      </div>

      {/* Add Customer Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">New Customer</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-600">Full Name *</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="Kofi Mensah"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Phone *</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="+233241234567"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Email</label>
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                type="email"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="kofi@example.com"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Ghana Card Number</label>
              <input
                name="ghana_card_number"
                value={form.ghana_card_number}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="GHA-123456789"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="Accra, Ghana"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Business Name</label>
              <input
                name="business_name"
                value={form.business_name}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="Kofi Traders"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-gray-600">Business Type</label>
              <select
                name="business_type"
                value={form.business_type}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="">Select type...</option>
                <option value="Retail">Retail</option>
                <option value="Trading">Trading</option>
                <option value="Food & Beverage">Food & Beverage</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Transport">Transport</option>
                <option value="Services">Services</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Individual">Individual</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Customer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customers Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-8 text-gray-400">
                  No customers yet. Add your first one!
                </td>
              </tr>
            ) : (
              customers.map(c => (
                <tr key={c.id} className="border-t hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{c.full_name}</td>
                  <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-600">{c.business_name || '—'}</td>
                  <td className="px-4 py-3">
                    {c.business_type ? (
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                        {c.business_type}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{c.address || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}