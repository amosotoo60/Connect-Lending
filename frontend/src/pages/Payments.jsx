import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    loan_id: '',
    customer_id: '',
    amount_paid: '',
    payment_date: '',
    payment_method: 'cash',
    reference_number: '',
    notes: ''
  });

  const fetchPayments = () => {
    api.get('/payments').then(res => {
      setPayments(res.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchPayments();
    api.get('/loans').then(res => setLoans(res.data));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // When loan is selected, auto fill customer_id
  const handleLoanSelect = (e) => {
    const loan_id = e.target.value;
    const selectedLoan = loans.find(l => l.id === loan_id);
    setForm({
      ...form,
      loan_id,
      customer_id: selectedLoan ? selectedLoan.customer_id : ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/payments', form);
      setForm({
        loan_id: '',
        customer_id: '',
        amount_paid: '',
        payment_date: '',
        payment_method: 'cash',
        reference_number: '',
        notes: ''
      });
      setShowForm(false);
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const methodColors = {
    cash: 'bg-gray-100 text-gray-700',
    mobile_money: 'bg-green-100 text-green-700',
    bank_transfer: 'bg-blue-100 text-blue-700',
    cheque: 'bg-purple-100 text-purple-700'
  };

  if (loading) return <p className="text-center mt-20 text-gray-400">Loading payments...</p>;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Payments</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition"
        >
          {showForm ? 'Cancel' : '+ Record Payment'}
        </button>
      </div>

      {/* Record Payment Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Record New Payment</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Loan selector */}
            <div className="md:col-span-2">
              <label className="text-sm text-gray-600">Select Loan *</label>
              <select
                name="loan_id"
                value={form.loan_id}
                onChange={handleLoanSelect}
                required
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="">Select a loan...</option>
                {loans
                  .filter(l => l.status === 'active')
                  .map(l => (
                    <option key={l.id} value={l.id}>
                      {l.customer_name} — GHS {parseFloat(l.amount).toLocaleString()} ({l.term_months} months)
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600">Amount Paid (GHS) *</label>
              <input
                name="amount_paid"
                value={form.amount_paid}
                onChange={handleChange}
                required
                type="number"
                step="0.01"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="854.17"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600">Payment Date *</label>
              <input
                name="payment_date"
                value={form.payment_date}
                onChange={handleChange}
                required
                type="date"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600">Payment Method *</label>
              <select
                name="payment_method"
                value={form.payment_method}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="cash">Cash</option>
                <option value="mobile_money">Mobile Money</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600">Reference Number</label>
              <input
                name="reference_number"
                value={form.reference_number}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="TXN-123456 (optional)"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm text-gray-600">Notes</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={2}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="Any notes about this payment..."
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition disabled:opacity-50"
              >
                {submitting ? 'Recording...' : 'Record Payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payments Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount Paid</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-8 text-gray-400">
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              payments.map(p => (
                <tr key={p.id} className="border-t hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{p.customer_name}</td>
                  <td className="px-4 py-3 font-semibold text-green-700">
                    GHS {parseFloat(p.amount_paid).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${methodColors[p.payment_method] || 'bg-gray-100 text-gray-700'}`}>
                      {p.payment_method.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.reference_number || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(p.payment_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.notes || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}