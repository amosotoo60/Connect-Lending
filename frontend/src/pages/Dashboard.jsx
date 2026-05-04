import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(res => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <p className="text-center mt-20 text-gray-400">Loading dashboard...</p>;

  const { summary, recent_payments, recent_loans } = data;

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800">Business Overview</h2>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={summary.total_customers} color="blue" />
        <StatCard title="Active Loans" value={summary.active_loans} color="yellow" />
        <StatCard title="Total Disbursed" value={`GHS ${summary.total_disbursed.toLocaleString()}`} color="blue" />
        <StatCard title="Total Collected" value={`GHS ${summary.total_collected.toLocaleString()}`} color="green" />
        <StatCard title="Outstanding" value={`GHS ${summary.total_outstanding.toLocaleString()}`} color="yellow" />
        <StatCard title="Overdue Loans" value={summary.overdue_count} color="red" />
        <StatCard title="Overdue Amount" value={`GHS ${summary.overdue_amount.toLocaleString()}`} color="red" />
        <StatCard
          title="Net Profit"
          value={`GHS ${summary.profit.toLocaleString()}`}
          color={summary.profit >= 0 ? 'green' : 'red'}
          subtitle={summary.profit >= 0 ? 'Profitable' : 'Loans still active'}
        />
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Recent Loans */}
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Recent Loans</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b">
                <th className="pb-2">Customer</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent_loans.map(loan => (
                <tr key={loan.id} className="border-b last:border-0">
                  <td className="py-2">{loan.customer_name}</td>
                  <td className="py-2">GHS {parseFloat(loan.amount).toLocaleString()}</td>
                  <td className="py-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      loan.status === 'active' ? 'bg-yellow-100 text-yellow-700' :
                      loan.status === 'paid' ? 'bg-green-100 text-green-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {loan.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Recent Payments</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b">
                <th className="pb-2">Customer</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Method</th>
              </tr>
            </thead>
            <tbody>
              {recent_payments.map((payment, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2">{payment.customer_name}</td>
                  <td className="py-2">GHS {parseFloat(payment.amount_paid).toLocaleString()}</td>
                  <td className="py-2 capitalize">{payment.payment_method.replace('_', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}