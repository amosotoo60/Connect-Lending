const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET full profitability report
router.get('/profitability', async (req, res) => {
  // Overall summary
  const summary = await pool.query(`
    SELECT
      COUNT(*) AS total_loans,
      COALESCE(SUM(amount), 0) AS total_disbursed,
      COALESCE(SUM(amount * interest_rate / 100 * term_months / 12), 0) AS total_interest_expected,
      COUNT(*) FILTER (WHERE status = 'active') AS active_loans,
      COUNT(*) FILTER (WHERE status = 'paid') AS paid_loans,
      COUNT(*) FILTER (WHERE status = 'defaulted') AS defaulted_loans
    FROM loans
  `);

  // Total actually collected
  const collected = await pool.query(`
    SELECT COALESCE(SUM(amount_paid), 0) AS total_collected FROM payments
  `);

  // Total outstanding
  const outstanding = await pool.query(`
    SELECT COALESCE(SUM(amount_due), 0) AS total_outstanding
    FROM repayment_schedules WHERE status = 'pending'
  `);

  // Overdue
  const overdue = await pool.query(`
    SELECT
      COUNT(*) AS overdue_count,
      COALESCE(SUM(amount_due), 0) AS overdue_amount
    FROM repayment_schedules
    WHERE status = 'pending' AND due_date < CURRENT_DATE
  `);

  // Monthly collections
  const monthly = await pool.query(`
    SELECT
      TO_CHAR(payment_date, 'Mon YYYY') AS month,
      TO_CHAR(payment_date, 'YYYY-MM') AS month_key,
      COALESCE(SUM(amount_paid), 0) AS collected,
      COUNT(*) AS payment_count
    FROM payments
    GROUP BY month, month_key
    ORDER BY month_key ASC
  `);

  // Monthly disbursements
  const disbursements = await pool.query(`
    SELECT
      TO_CHAR(disbursement_date, 'Mon YYYY') AS month,
      TO_CHAR(disbursement_date, 'YYYY-MM') AS month_key,
      COALESCE(SUM(amount), 0) AS disbursed,
      COUNT(*) AS loan_count
    FROM loans
    GROUP BY month, month_key
    ORDER BY month_key ASC
  `);

  // Per loan profitability
  const loanBreakdown = await pool.query(`
    SELECT
      loans.id,
      loans.amount,
      loans.interest_rate,
      loans.interest_type,
      loans.term_months,
      loans.status,
      loans.disbursement_date,
      customers.full_name AS customer_name,
      COALESCE(SUM(payments.amount_paid), 0) AS total_paid,
      (loans.amount * loans.interest_rate / 100 * loans.term_months / 12) AS interest_expected,
      loans.amount + (loans.amount * loans.interest_rate / 100 * loans.term_months / 12) AS total_expected
    FROM loans
    JOIN customers ON loans.customer_id = customers.id
    LEFT JOIN payments ON payments.loan_id = loans.id
    GROUP BY loans.id, customers.full_name
    ORDER BY loans.created_at DESC
  `);

  const s = summary.rows[0];
  const totalDisbursed = parseFloat(s.total_disbursed);
  const totalCollected = parseFloat(collected.rows[0].total_collected);
  const totalInterestExpected = parseFloat(s.total_interest_expected);
  const totalOutstanding = parseFloat(outstanding.rows[0].total_outstanding);
  const collectionRate = totalDisbursed > 0 ? ((totalCollected / (totalDisbursed + totalInterestExpected)) * 100).toFixed(1) : 0;
  const roi = totalDisbursed > 0 ? (((totalCollected - totalDisbursed) / totalDisbursed) * 100).toFixed(2) : 0;

  res.json({
    summary: {
      total_loans: parseInt(s.total_loans),
      active_loans: parseInt(s.active_loans),
      paid_loans: parseInt(s.paid_loans),
      defaulted_loans: parseInt(s.defaulted_loans),
      total_disbursed: totalDisbursed,
      total_collected: totalCollected,
      total_interest_expected: totalInterestExpected,
      total_outstanding: totalOutstanding,
      overdue_count: parseInt(overdue.rows[0].overdue_count),
      overdue_amount: parseFloat(overdue.rows[0].overdue_amount),
      net_profit: totalCollected - totalDisbursed,
      collection_rate: parseFloat(collectionRate),
      roi: parseFloat(roi)
    },
    monthly_collections: monthly.rows,
    monthly_disbursements: disbursements.rows,
    loan_breakdown: loanBreakdown.rows
  });
});

module.exports = router;