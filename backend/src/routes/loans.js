const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all loans
router.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT 
      loans.*,
      customers.full_name AS customer_name,
      customers.phone AS customer_phone,
      customers.business_name
     FROM loans
     JOIN customers ON loans.customer_id = customers.id
     ORDER BY loans.created_at DESC`
  );
  res.json(result.rows);
});

// GET single loan by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    `SELECT 
      loans.*,
      customers.full_name AS customer_name,
      customers.phone AS customer_phone,
      customers.business_name
     FROM loans
     JOIN customers ON loans.customer_id = customers.id
     WHERE loans.id = $1`,
    [id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Loan not found' });
  }
  res.json(result.rows[0]);
});

// GET all loans for a specific customer
router.get('/customer/:customer_id', async (req, res) => {
  const { customer_id } = req.params;
  const result = await pool.query(
    `SELECT * FROM loans 
     WHERE customer_id = $1 
     ORDER BY created_at DESC`,
    [customer_id]
  );
  res.json(result.rows);
});

// POST create new loan + auto generate repayment schedule
router.post('/', async (req, res) => {
  const {
    customer_id,
    amount,
    interest_rate,
    interest_type,
    term_months,
    disbursement_date,
    notes,
    created_by
  } = req.body;

  // Validate required fields
  if (!customer_id || !amount || !interest_rate || !term_months || !disbursement_date) {
    return res.status(400).json({ error: 'Missing required loan fields' });
  }

  // Validate numbers
  if (parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Loan amount must be greater than zero' });
  }

  if (parseFloat(interest_rate) < 0) {
    return res.status(400).json({ error: 'Interest rate cannot be negative' });
  }

  if (parseInt(term_months) <= 0) {
    return res.status(400).json({ error: 'Loan term must be at least 1 month' });
  }

  // Calculate due date
  const due = new Date(disbursement_date);
  due.setMonth(due.getMonth() + parseInt(term_months));
  const due_date = due.toISOString().split('T')[0];

  // Calculate monthly repayment amount
  const principal = parseFloat(amount);
  const rate = parseFloat(interest_rate) / 100;
  let monthly_amount;

  if (interest_type === 'flat') {
    const total_interest = principal * rate * (parseInt(term_months) / 12);
    monthly_amount = ((principal + total_interest) / parseInt(term_months)).toFixed(2);
  } else {
    // Reducing balance
    const monthly_rate = rate / 12;
    monthly_amount = (
      (principal * monthly_rate) /
      (1 - Math.pow(1 + monthly_rate, -parseInt(term_months)))
    ).toFixed(2);
  }

  // Start a transaction
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert the loan
    const loanResult = await client.query(
      `INSERT INTO loans
        (customer_id, amount, interest_rate, interest_type, term_months, disbursement_date, due_date, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [customer_id, amount, interest_rate, interest_type || 'flat', term_months, disbursement_date, due_date, notes, created_by]
    );

    const loan = loanResult.rows[0];

    // Auto generate repayment schedule
    for (let i = 1; i <= parseInt(term_months); i++) {
      const schedule_date = new Date(disbursement_date);
      schedule_date.setMonth(schedule_date.getMonth() + i);
      const payment_due_date = schedule_date.toISOString().split('T')[0];

      await client.query(
        `INSERT INTO repayment_schedules (loan_id, due_date, amount_due)
         VALUES ($1, $2, $3)`,
        [loan.id, payment_due_date, monthly_amount]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      loan,
      monthly_payment: monthly_amount,
      message: `Loan created with ${term_months} repayment schedules`
    });

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

// PATCH update loan status
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['active', 'paid', 'defaulted', 'restructured'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const result = await pool.query(
    `UPDATE loans SET status = $1, updated_at = NOW()
     WHERE id = $2 RETURNING *`,
    [status, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Loan not found' });
  }

  res.json(result.rows[0]);
});

module.exports = router;