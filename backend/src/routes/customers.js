const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all customers
router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM customers ORDER BY created_at DESC'
  );
  res.json(result.rows);
});

// GET single customer by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    'SELECT * FROM customers WHERE id = $1', [id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(result.rows[0]);
});

// POST create new customer
router.post('/', async (req, res) => {
  const {
    full_name,
    phone,
    email,
    ghana_card_number,
    address,
    business_name,
    business_type
  } = req.body;

  if (!full_name || !phone) {
    return res.status(400).json({ error: 'Full name and phone are required' });
  }

  const result = await pool.query(
    `INSERT INTO customers 
      (full_name, phone, email, ghana_card_number, address, business_name, business_type)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [full_name, phone, email, ghana_card_number, address, business_name, business_type]
  );

  res.status(201).json(result.rows[0]);
});

// PUT update customer
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const {
    full_name,
    phone,
    email,
    ghana_card_number,
    address,
    business_name,
    business_type
  } = req.body;

  const result = await pool.query(
    `UPDATE customers SET
      full_name = $1,
      phone = $2,
      email = $3,
      ghana_card_number = $4,
      address = $5,
      business_name = $6,
      business_type = $7,
      updated_at = NOW()
     WHERE id = $8
     RETURNING *`,
    [full_name, phone, email, ghana_card_number, address, business_name, business_type, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  res.json(result.rows[0]);
});

// DELETE customer
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    'DELETE FROM customers WHERE id = $1 RETURNING *', [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  res.json({ message: 'Customer deleted successfully' });
});

// GET full loan history for a customer
router.get('/:id/history', async (req, res) => {
  const { id } = req.params;

  const customer = await pool.query(
    `SELECT * FROM customers WHERE id = $1`, [id]
  );

  if (customer.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  const loans = await pool.query(
    `SELECT
      loans.*,
      COALESCE(SUM(payments.amount_paid), 0) AS total_paid,
      (loans.amount * loans.interest_rate / 100 * loans.term_months / 12) AS interest_expected,
      loans.amount + (loans.amount * loans.interest_rate / 100 * loans.term_months / 12) AS total_expected
     FROM loans
     LEFT JOIN payments ON payments.loan_id = loans.id
     WHERE loans.customer_id = $1
     GROUP BY loans.id
     ORDER BY loans.created_at DESC`,
    [id]
  );

  const payments = await pool.query(
    `SELECT payments.*, loans.amount AS loan_amount
     FROM payments
     JOIN loans ON payments.loan_id = loans.id
     WHERE payments.customer_id = $1
     ORDER BY payments.payment_date DESC`,
    [id]
  );

  const totalBorrowed = loans.rows.reduce((sum, l) => sum + parseFloat(l.amount), 0);
  const totalPaid = loans.rows.reduce((sum, l) => sum + parseFloat(l.total_paid), 0);
  const totalOutstanding = loans.rows.reduce((sum, l) => {
    const outstanding = parseFloat(l.total_expected) - parseFloat(l.total_paid);
    return sum + (outstanding > 0 ? outstanding : 0);
  }, 0);
  const paidLoans = loans.rows.filter(l => l.status === 'paid').length;
  const activeLoans = loans.rows.filter(l => l.status === 'active').length;
  const defaultedLoans = loans.rows.filter(l => l.status === 'defaulted').length;

  // Simple credit score based on repayment behavior
  let creditScore = 'Good';
  let creditColor = 'var(--emerald)';
  if (defaultedLoans > 0) { creditScore = 'Poor'; creditColor = 'var(--danger)'; }
  else if (activeLoans > 0 && paidLoans === 0) { creditScore = 'New'; creditColor = 'var(--gold)'; }
  else if (paidLoans > 0 && defaultedLoans === 0) { creditScore = 'Excellent'; creditColor = 'var(--emerald)'; }

  res.json({
    customer: customer.rows[0],
    stats: {
      total_loans: loans.rows.length,
      active_loans: activeLoans,
      paid_loans: paidLoans,
      defaulted_loans: defaultedLoans,
      total_borrowed: totalBorrowed,
      total_paid: totalPaid,
      total_outstanding: totalOutstanding,
      credit_score: creditScore,
      credit_color: creditColor
    },
    loans: loans.rows,
    payments: payments.rows
  });
});

module.exports = router;