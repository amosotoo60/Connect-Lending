const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET repayment schedule for a loan
router.get('/loan/:loan_id', async (req, res) => {
  const { loan_id } = req.params;
  const result = await pool.query(
    `SELECT * FROM repayment_schedules
     WHERE loan_id = $1
     ORDER BY due_date ASC`,
    [loan_id]
  );
  res.json(result.rows);
});

// GET all overdue repayments
router.get('/overdue', async (req, res) => {
  const result = await pool.query(
    `SELECT 
      repayment_schedules.*,
      loans.amount AS loan_amount,
      loans.interest_rate,
      customers.full_name AS customer_name,
      customers.phone AS customer_phone
     FROM repayment_schedules
     JOIN loans ON repayment_schedules.loan_id = loans.id
     JOIN customers ON loans.customer_id = customers.id
     WHERE repayment_schedules.status = 'pending'
     AND repayment_schedules.due_date < CURRENT_DATE
     ORDER BY repayment_schedules.due_date ASC`
  );
  res.json(result.rows);
});

// GET summary for a loan - total paid, outstanding, next due
router.get('/summary/:loan_id', async (req, res) => {
  const { loan_id } = req.params;

  const loan = await pool.query(
    `SELECT loans.*, customers.full_name AS customer_name
     FROM loans
     JOIN customers ON loans.customer_id = customers.id
     WHERE loans.id = $1`,
    [loan_id]
  );

  if (loan.rows.length === 0) {
    return res.status(404).json({ error: 'Loan not found' });
  }

  const totalPaid = await pool.query(
    `SELECT COALESCE(SUM(amount_paid), 0) AS total_paid
     FROM payments WHERE loan_id = $1`,
    [loan_id]
  );

  const outstanding = await pool.query(
    `SELECT COALESCE(SUM(amount_due), 0) AS outstanding
     FROM repayment_schedules
     WHERE loan_id = $1 AND status = 'pending'`,
    [loan_id]
  );

  const nextDue = await pool.query(
    `SELECT * FROM repayment_schedules
     WHERE loan_id = $1 AND status = 'pending'
     ORDER BY due_date ASC LIMIT 1`,
    [loan_id]
  );

  res.json({
    loan: loan.rows[0],
    total_paid: totalPaid.rows[0].total_paid,
    outstanding_balance: outstanding.rows[0].outstanding,
    next_payment: nextDue.rows[0] || null
  });
});

module.exports = router;