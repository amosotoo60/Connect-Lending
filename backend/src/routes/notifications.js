const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all notifications
router.get('/', async (req, res) => {
  const notifications = [];

  // Overdue payments
  const overdue = await pool.query(`
    SELECT
      rs.id,
      rs.due_date,
      rs.amount_due,
      CURRENT_DATE - rs.due_date AS days_overdue,
      customers.full_name AS customer_name,
      customers.phone AS customer_phone
    FROM repayment_schedules rs
    JOIN loans ON rs.loan_id = loans.id
    JOIN customers ON loans.customer_id = customers.id
    WHERE rs.status = 'pending'
    AND rs.due_date < CURRENT_DATE
    ORDER BY days_overdue DESC
  `);

  overdue.rows.forEach(o => {
    notifications.push({
      id: `overdue-${o.id}`,
      type: 'overdue',
      priority: parseInt(o.days_overdue) >= 30 ? 'high' : 'medium',
      title: 'Overdue Payment',
      message: `${o.customer_name} has a payment of GHS ${parseFloat(o.amount_due).toLocaleString()} overdue by ${o.days_overdue} days`,
      customer_name: o.customer_name,
      customer_phone: o.customer_phone,
      amount: parseFloat(o.amount_due),
      date: o.due_date,
      created_at: new Date().toISOString()
    });
  });

  // Loans due this week
  const dueSoon = await pool.query(`
    SELECT
      rs.id,
      rs.due_date,
      rs.amount_due,
      rs.due_date - CURRENT_DATE AS days_until_due,
      customers.full_name AS customer_name,
      customers.phone AS customer_phone
    FROM repayment_schedules rs
    JOIN loans ON rs.loan_id = loans.id
    JOIN customers ON loans.customer_id = customers.id
    WHERE rs.status = 'pending'
    AND rs.due_date >= CURRENT_DATE
    AND rs.due_date <= CURRENT_DATE + INTERVAL '7 days'
    ORDER BY rs.due_date ASC
  `);

  dueSoon.rows.forEach(d => {
    notifications.push({
      id: `due-${d.id}`,
      type: 'due_soon',
      priority: parseInt(d.days_until_due) <= 2 ? 'high' : 'low',
      title: 'Payment Due Soon',
      message: `${d.customer_name} has a payment of GHS ${parseFloat(d.amount_due).toLocaleString()} due in ${d.days_until_due} day${d.days_until_due === 1 ? '' : 's'}`,
      customer_name: d.customer_name,
      customer_phone: d.customer_phone,
      amount: parseFloat(d.amount_due),
      date: d.due_date,
      created_at: new Date().toISOString()
    });
  });

  // Recent payments (last 48 hours)
  const recentPayments = await pool.query(`
    SELECT
      payments.id,
      payments.amount_paid,
      payments.payment_method,
      payments.created_at,
      customers.full_name AS customer_name
    FROM payments
    JOIN customers ON payments.customer_id = customers.id
    WHERE payments.created_at >= NOW() - INTERVAL '48 hours'
    ORDER BY payments.created_at DESC
  `);

  recentPayments.rows.forEach(p => {
    notifications.push({
      id: `payment-${p.id}`,
      type: 'payment',
      priority: 'low',
      title: 'Payment Received',
      message: `GHS ${parseFloat(p.amount_paid).toLocaleString()} received from ${p.customer_name} via ${p.payment_method.replace('_', ' ')}`,
      customer_name: p.customer_name,
      amount: parseFloat(p.amount_paid),
      date: p.created_at,
      created_at: p.created_at
    });
  });

  // New customers (last 7 days)
  const newCustomers = await pool.query(`
    SELECT id, full_name, business_name, created_at
    FROM customers
    WHERE created_at >= NOW() - INTERVAL '7 days'
    ORDER BY created_at DESC
  `);

  newCustomers.rows.forEach(c => {
    notifications.push({
      id: `customer-${c.id}`,
      type: 'new_customer',
      priority: 'low',
      title: 'New Customer',
      message: `${c.full_name}${c.business_name ? ` (${c.business_name})` : ''} was added as a new customer`,
      customer_name: c.full_name,
      date: c.created_at,
      created_at: c.created_at
    });
  });

  // New loans (last 7 days)
  const newLoans = await pool.query(`
    SELECT
      loans.id,
      loans.amount,
      loans.created_at,
      customers.full_name AS customer_name
    FROM loans
    JOIN customers ON loans.customer_id = customers.id
    WHERE loans.created_at >= NOW() - INTERVAL '7 days'
    ORDER BY loans.created_at DESC
  `);

  newLoans.rows.forEach(l => {
    notifications.push({
      id: `loan-${l.id}`,
      type: 'new_loan',
      priority: 'low',
      title: 'New Loan Issued',
      message: `GHS ${parseFloat(l.amount).toLocaleString()} loan issued to ${l.customer_name}`,
      customer_name: l.customer_name,
      amount: parseFloat(l.amount),
      date: l.created_at,
      created_at: l.created_at
    });
  });

  // Sort — high priority first then by date
  notifications.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(b.created_at) - new Date(a.created_at);
  });

  res.json({
    total: notifications.length,
    unread: notifications.filter(n => n.priority === 'high' || n.priority === 'medium').length,
    notifications
  });
});

module.exports = router;