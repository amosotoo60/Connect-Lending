const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET full business dashboard summary
router.get('/', async (req, res) => {
  try {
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

    // Overdue payments
    const overdue = await pool.query(
      `SELECT COUNT(*) AS overdue_count,
       COALESCE(SUM(amount_due), 0) AS overdue_amount
       FROM repayment_schedules
       WHERE status = 'pending' AND due_date < CURRENT_DATE`
    );

    // THIS MONTH: interest earned
    // Interest earned = payments collected this month minus principal portion
    const thisMonthInterest = await pool.query(
      `SELECT 
        COALESCE(SUM(p.amount_paid), 0) AS this_month_collected,
        COUNT(DISTINCT p.id) AS this_month_payment_count
       FROM payments p
       WHERE DATE_TRUNC('month', p.payment_date) = DATE_TRUNC('month', CURRENT_DATE)`
    );

    // THIS MONTH: new loans disbursed
    const thisMonthDisbursed = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) AS this_month_disbursed,
              COUNT(*) AS this_month_loan_count
       FROM loans
       WHERE DATE_TRUNC('month', disbursement_date) = DATE_TRUNC('month', CURRENT_DATE)`
    );

    // UPCOMING PAYMENTS: due in next 7 days
    const upcomingPayments = await pool.query(
      `SELECT 
        rs.id,
        rs.due_date,
        rs.amount_due,
        rs.status,
        c.full_name AS customer_name,
        c.phone AS customer_phone,
        l.amount AS loan_amount,
        l.id AS loan_id
       FROM repayment_schedules rs
       JOIN loans l ON rs.loan_id = l.id
       JOIN customers c ON l.customer_id = c.id
       WHERE rs.status = 'pending'
         AND rs.due_date >= CURRENT_DATE
         AND rs.due_date <= CURRENT_DATE + INTERVAL '7 days'
       ORDER BY rs.due_date ASC
       LIMIT 10`
    );

    // MONTHLY COLLECTIONS for the last 6 months (for chart)
    const monthlyCollections = await pool.query(
      `SELECT 
        TO_CHAR(DATE_TRUNC('month', payment_date), 'Mon YY') AS month,
        COALESCE(SUM(amount_paid), 0) AS collected
       FROM payments
       WHERE payment_date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY DATE_TRUNC('month', payment_date)
       ORDER BY DATE_TRUNC('month', payment_date) ASC`
    );

    // Profitability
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
        profit: profit,
        this_month_collected: parseFloat(thisMonthInterest.rows[0].this_month_collected),
        this_month_payment_count: parseInt(thisMonthInterest.rows[0].this_month_payment_count),
        this_month_disbursed: parseFloat(thisMonthDisbursed.rows[0].this_month_disbursed),
        this_month_loan_count: parseInt(thisMonthDisbursed.rows[0].this_month_loan_count),
      },
      upcoming_payments: upcomingPayments.rows,
      monthly_collections: monthlyCollections.rows,
      recent_payments: recentPayments.rows,
      recent_loans: recentLoans.rows
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

module.exports = router;