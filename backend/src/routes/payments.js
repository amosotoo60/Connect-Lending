const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all payments
router.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT 
      payments.*,
      customers.full_name AS customer_name,
      loans.amount AS loan_amount,
      loans.interest_rate
     FROM payments
     JOIN customers ON payments.customer_id = customers.id
     JOIN loans ON payments.loan_id = loans.id
     ORDER BY payments.created_at DESC`
  );
  res.json(result.rows);
});

// GET payments for a specific loan
router.get('/loan/:loan_id', async (req, res) => {
  const { loan_id } = req.params;
  const result = await pool.query(
    `SELECT * FROM payments 
     WHERE loan_id = $1 
     ORDER BY payment_date DESC`,
    [loan_id]
  );
  res.json(result.rows);
});

// GET payments for a specific customer
router.get('/customer/:customer_id', async (req, res) => {
  const { customer_id } = req.params;
  const result = await pool.query(
    `SELECT * FROM payments 
     WHERE customer_id = $1 
     ORDER BY payment_date DESC`,
    [customer_id]
  );
  res.json(result.rows);
});

// POST record a new payment
router.post('/', async (req, res) => {
  const {
    loan_id,
    customer_id,
    amount_paid,
    payment_date,
    payment_method,
    reference_number,
    recorded_by,
    notes
  } = req.body;

  // Validate required fields
  if (!loan_id || !customer_id || !amount_paid || !payment_date) {
    return res.status(400).json({
      error: 'loan_id, customer_id, amount_paid and payment_date are required'
    });
  }

  // Validate amount is positive
  if (parseFloat(amount_paid) <= 0) {
    return res.status(400).json({
      error: 'Payment amount must be greater than zero'
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Record the payment
    const paymentResult = await client.query(
      `INSERT INTO payments
        (loan_id, customer_id, amount_paid, payment_date, payment_method, reference_number, recorded_by, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [loan_id, customer_id, amount_paid, payment_date, payment_method || 'cash', reference_number, recorded_by, notes]
    );

    // Find oldest pending repayment schedule and mark it paid
    const scheduleResult = await client.query(
      `SELECT id FROM repayment_schedules
       WHERE loan_id = $1 AND status = 'pending'
       ORDER BY due_date ASC
       LIMIT 1`,
      [loan_id]
    );

    if (scheduleResult.rows.length > 0) {
      await client.query(
        `UPDATE repayment_schedules 
         SET status = 'paid'
         WHERE id = $1`,
        [scheduleResult.rows[0].id]
      );
    }

    // Check if all schedules are paid — if so mark loan as paid
    const remainingResult = await client.query(
      `SELECT COUNT(*) FROM repayment_schedules
       WHERE loan_id = $1 AND status = 'pending'`,
      [loan_id]
    );

    if (parseInt(remainingResult.rows[0].count) === 0) {
      await client.query(
        `UPDATE loans SET status = 'paid', updated_at = NOW()
         WHERE id = $1`,
        [loan_id]
      );
    }

    // Log the audit
    await client.query(
      `INSERT INTO audit_logs (action, table_name, record_id, details)
       VALUES ($1, $2, $3, $4)`,
      ['PAYMENT_RECORDED', 'payments', paymentResult.rows[0].id,
       JSON.stringify({ amount_paid, loan_id, customer_id })]
    );

    await client.query('COMMIT');

    res.status(201).json({
      payment: paymentResult.rows[0],
      message: 'Payment recorded successfully'
    });

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

module.exports = router;