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

module.exports = router;