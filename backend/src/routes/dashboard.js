const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET full business dashboard summary
router.get('/', async (req, res) => {

  // Total customers
  const customers = await pool.query(
    `SELECT COUNT(*) AS total_customers FROM customers`
  );

  // Loan stats
  const loanStats = await pool.query(
    `SELECT
      COUNT(*) AS total_loans,
      COALESCE(SUM(amount), 0) AS total_disbursed,
      COUNT(*) FILTER (WHERE status = 'active') AS active_loans,
      COUNT(*) FILTER (WHERE status = 'paid') AS paid_loans,
      COUNT(*) FILTER (WHERE status = 'defaulted') AS defaulted_loans
     FROM loans`
  );

  // Total collected (all payments)
  const collections = await pool.query(
    `SELECT COALESCE(SUM(amount_paid), 0) AS total_collected FROM payments`
  );

  // Total outstanding
  const outstanding = await pool.query(
    `SELECT COALESCE(SUM(amount_due), 0) AS total_outstanding
     FROM repayment_schedules
     WHERE status = 'pending'`
  );

  // Overdue payments count
  const overdue = await pool.query(
    `SELECT COUNT(*) AS overdue_count,
     COALESCE(SUM(amount_due), 0) AS overdue_amount
     FROM repayment_schedules
     WHERE status = 'pending' AND due_date < CURRENT_DATE`
  );

  // Profitability — total collected minus total disbursed
  const totalDisbursed = parseFloat(loanStats.rows[0].total_disbursed);
  const totalCollected = parseFloat(collections.rows[0].total_collected);
  const profit = totalCollected - totalDisbursed;

  // Recent payments (last 5)
  const recentPayments = await pool.query(
    `SELECT 
      payments.amount_paid,
      payments.payment_date,
      payments.payment_method,
      customers.full_name AS customer_name
     FROM payments
     JOIN customers ON payments.customer_id = customers.id
     ORDER BY payments.created_at DESC
     LIMIT 5`
  );

  // Recent loans (last 5)
  const recentLoans = await pool.query(
    `SELECT
      loans.id,
      loans.amount,
      loans.status,
      loans.disbursement_date,
      customers.full_name AS customer_name
     FROM loans
     JOIN customers ON loans.customer_id = customers.id
     ORDER BY loans.created_at DESC
     LIMIT 5`
  );

  res.json({
    summary: {
      total_customers: parseInt(customers.rows[0].total_customers),
      total_loans: parseInt(loanStats.rows[0].total_loans),
      active_loans: parseInt(loanStats.rows[0].active_loans),
      paid_loans: parseInt(loanStats.rows[0].paid_loans),
      defaulted_loans: parseInt(loanStats.rows[0].defaulted_loans),
      total_disbursed: totalDisbursed,
      total_collected: totalCollected,
      total_outstanding: parseFloat(outstanding.rows[0].total_outstanding),
      overdue_count: parseInt(overdue.rows[0].overdue_count),
      overdue_amount: parseFloat(overdue.rows[0].overdue_amount),
      profit: profit
    },
    recent_payments: recentPayments.rows,
    recent_loans: recentLoans.rows
  });
});

module.exports = router;