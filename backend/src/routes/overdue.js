const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all overdue loans with full details
router.get('/', async (req, res) => {
  const result = await pool.query(`
    SELECT
      rs.id AS schedule_id,
      rs.due_date,
      rs.amount_due,
      rs.status AS schedule_status,
      CURRENT_DATE - rs.due_date AS days_overdue,
      loans.id AS loan_id,
      loans.amount AS loan_amount,
      loans.interest_rate,
      loans.term_months,
      loans.status AS loan_status,
      customers.id AS customer_id,
      customers.full_name AS customer_name,
      customers.phone AS customer_phone,
      customers.business_name
    FROM repayment_schedules rs
    JOIN loans ON rs.loan_id = loans.id
    JOIN customers ON loans.customer_id = customers.id
    WHERE rs.status = 'pending'
    AND rs.due_date < CURRENT_DATE
    ORDER BY days_overdue DESC
  `);

  res.json(result.rows);
});

// PATCH mark a loan as defaulted
router.patch('/:loan_id/default', async (req, res) => {
  const { loan_id } = req.params;

  const result = await pool.query(
    `UPDATE loans SET status = 'defaulted', updated_at = NOW()
     WHERE id = $1 RETURNING *`,
    [loan_id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Loan not found' });
  }

  await pool.query(
    `INSERT INTO audit_logs (action, table_name, record_id, details)
     VALUES ($1, $2, $3, $4)`,
    ['LOAN_DEFAULTED', 'loans', loan_id, JSON.stringify({ loan_id })]
  );

  res.json({ message: 'Loan marked as defaulted', loan: result.rows[0] });
});

// PATCH mark a loan as restructured
router.patch('/:loan_id/restructure', async (req, res) => {
  const { loan_id } = req.params;

  const result = await pool.query(
    `UPDATE loans SET status = 'restructured', updated_at = NOW()
     WHERE id = $1 RETURNING *`,
    [loan_id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Loan not found' });
  }

  await pool.query(
    `INSERT INTO audit_logs (action, table_name, record_id, details)
     VALUES ($1, $2, $3, $4)`,
    ['LOAN_RESTRUCTURED', 'loans', loan_id, JSON.stringify({ loan_id })]
  );

  res.json({ message: 'Loan marked as restructured', loan: result.rows[0] });
});

module.exports = router;