import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [form, setForm] = useState({
    customer_id: '',
    amount: '',
    interest_rate: '',
    interest_type: 'flat',
    term_months: '',
    disbursement_date: '',
    notes: ''
  });

  const fetchLoans = () => {
    api.get('/loans').then(res => {
      setLoans(res.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchLoans();
    api.get('/customers').then(res => setCustomers(res.data));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/loans', form);
      setForm({
        customer_id: '',
        amount: '',
        interest_rate: '',
        interest_type: 'flat',
        term_months: '',
        disbursement_date: '',
        notes: ''
      });
      setShowForm(false);
      fetchLoans();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create loan');
    } finally {
      setSubmitting(false);
    }
  };

  const viewSchedule = async (loan) => {
    if (selectedLoan?.id === loan.id) {
      setSelectedLoan(null);
      setSchedule([]);
      return;
    }
    setSelectedLoan(loan);
    const res = await api.get(`/repayments/loan/${loan.id}`);
    setSchedule(res.data);
  };

  const statusColors = {
    active: 'bg-yellow-100 text-yellow-700',
    paid: 'bg-green-100 text-green-700',
    defaulted: 'bg-red-100 text-red-700',
    restructured: 'bg-purple-100 text-purple-700'
  };

  if (loading) return <p className="text-center mt-20 text-gray-400">Loading loans...</p>;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Loans</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition"
        >
          {showForm ? 'Cancel' : '+ New Loan'}
        </button>
      </div>

      {/* New Loan Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Create New Loan</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm text-gray-600">Customer *</label>
              <select
                name="customer_id"
                value={form.customer_id}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="">Select customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} — {c.phone}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Loan Amount (GHS) *</label>
              <input
                name="amount"
                value={form.amount}
                onChange={handleChange}
                required
                type="number"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="5000"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Interest Rate (%) *</label>
              <input
                name="interest_rate"
                value={form.interest_rate}
                onChange={handleChange}
                required
                type="number"
                step="0.01"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="5"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Interest Type *</label>
              <select
                name="interest_type"
                value={form.interest_type}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="flat">Flat Rate</option>
                <option value="reducing">Reducing Balance</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Term (Months) *</label>
              <input
                name="term_months"
                value={form.term_months}
                onChange={handleChange}
                required
                type="number"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="6"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Disbursement Date *</label>
              <input
                name="disbursement_date"
                value={form.disbursement_date}
                onChange={handleChange}
                required
                type="date"
                className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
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
                placeholder="Any additional notes about this loan..."
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Loan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loans Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Interest</th>
              <th className="px-4 py-3">Term</th>
              <th className="px-4 py-3">Disbursed</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Schedule</th>
            </tr>
          </thead>
          <tbody>
            {loans.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-8 text-gray-400">
                  No loans yet. Create your first one!
                </td>
              </tr>
            ) : (
              loans.map(loan => (
                <>
                  <tr key={loan.id} className="border-t hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium text-gray-800">{loan.customer_name}</td>
                    <td className="px-4 py-3">GHS {parseFloat(loan.amount).toLocaleString()}</td>
                    <td className="px-4 py-3">{loan.interest_rate}% ({loan.interest_type})</td>
                    <td className="px-4 py-3">{loan.term_months} months</td>
                    <td className="px-4 py-3">{new Date(loan.disbursement_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">{new Date(loan.due_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[loan.status]}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => viewSchedule(loan)}
                        className="text-blue-600 hover:underline text-xs font-medium"
                      >
                        {selectedLoan?.id === loan.id ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>

                  {/* Repayment Schedule Dropdown */}
                  {selectedLoan?.id === loan.id && (
                    <tr key={`${loan.id}-schedule`} className="bg-blue-50">
                      <td colSpan="8" className="px-6 py-4">
                        <p className="font-semibold text-blue-700 mb-3">
                          Repayment Schedule — {loan.customer_name}
                        </p>
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-blue-600">
                              <th className="pb-2">#</th>
                              <th className="pb-2">Due Date</th>
                              <th className="pb-2">Amount Due</th>
                              <th className="pb-2">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {schedule.map((s, i) => (
                              <tr key={s.id} className="border-t border-blue-100">
                                <td className="py-2">{i + 1}</td>
                                <td className="py-2">{new Date(s.due_date).toLocaleDateString()}</td>
                                <td className="py-2">GHS {parseFloat(s.amount_due).toLocaleString()}</td>
                                <td className="py-2">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    s.status === 'paid'
                                      ? 'bg-green-100 text-green-700'
                                      : new Date(s.due_date) < new Date()
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {s.status === 'paid' ? 'Paid' : new Date(s.due_date) < new Date() ? 'Overdue' : 'Pending'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}