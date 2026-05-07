const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const multer = require('multer');
const { uploadGhanaCard } = require('../services/storage');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  }
});

// GET all customers
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        customers.*,
        creator.full_name AS created_by_name,
        modifier.full_name AS modified_by_name
       FROM customers
       LEFT JOIN users creator ON customers.created_by = creator.id
       LEFT JOIN users modifier ON customers.modified_by = modifier.id
       ORDER BY customers.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get customers error:', err.message);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// GET single customer
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT 
        customers.*,
        creator.full_name AS created_by_name,
        modifier.full_name AS modified_by_name
       FROM customers
       LEFT JOIN users creator ON customers.created_by = creator.id
       LEFT JOIN users modifier ON customers.modified_by = modifier.id
       WHERE customers.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get customer error:', err.message);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

// POST create new customer — JSON only, no file upload
router.post('/', async (req, res) => {
  try {
    const {
      full_name, phone, email, ghana_card_number,
      address, business_name, business_type, created_by
    } = req.body;

    if (!full_name || !phone) {
      return res.status(400).json({ error: 'Full name and phone are required' });
    }

    const result = await pool.query(
      `INSERT INTO customers 
        (full_name, phone, email, ghana_card_number, address, 
         business_name, business_type, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        full_name,
        phone,
        email || null,
        ghana_card_number || null,
        address || null,
        business_name || null,
        business_type || null,
        created_by || null
      ]
    );

    await pool.query(
      `INSERT INTO audit_logs (action, table_name, record_id, details)
       VALUES ($1, $2, $3, $4)`,
      ['CUSTOMER_CREATED', 'customers', result.rows[0].id,
       JSON.stringify({ full_name, created_by })]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create customer error:', err.message);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'A customer with this Ghana Card number already exists.' });
    }
    res.status(500).json({ error: 'Failed to save customer: ' + err.message });
  }
});

// PUT update customer — JSON only, no file upload
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      full_name, phone, email, ghana_card_number,
      address, business_name, business_type,
      modified_by, ghana_card_photo_url
    } = req.body;

    const result = await pool.query(
      `UPDATE customers SET
        full_name = $1, phone = $2, email = $3,
        ghana_card_number = $4, address = $5,
        business_name = $6, business_type = $7,
        ghana_card_photo_url = COALESCE($8, ghana_card_photo_url),
        modified_by = $9, modified_at = NOW(), updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [
        full_name,
        phone,
        email || null,
        ghana_card_number || null,
        address || null,
        business_name || null,
        business_type || null,
        ghana_card_photo_url || null,
        modified_by || null,
        id
      ]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Customer not found' });

    await pool.query(
      `INSERT INTO audit_logs (action, table_name, record_id, details)
       VALUES ($1, $2, $3, $4)`,
      ['CUSTOMER_UPDATED', 'customers', id, JSON.stringify({ full_name, modified_by })]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update customer error:', err.message);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'A customer with this Ghana Card number already exists.' });
    }
    res.status(500).json({ error: 'Failed to save customer: ' + err.message });
  }
});

// PUT upload photo only — separate endpoint, won't block customer save
router.put('/:id/photo', upload.single('ghana_card_photo'), async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) return res.status(400).json({ error: 'No photo provided' });

    const ghana_card_photo_url = await uploadGhanaCard(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    const result = await pool.query(
      `UPDATE customers SET ghana_card_photo_url = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [ghana_card_photo_url, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Customer not found' });

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Photo upload error:', err.message);
    res.status(500).json({ error: 'Photo upload failed: ' + err.message });
  }
});

// DELETE customer
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const activeLoans = await pool.query(
      `SELECT COUNT(*) FROM loans WHERE customer_id = $1 AND status = 'active'`, [id]
    );

    if (parseInt(activeLoans.rows[0].count) > 0) {
      return res.status(400).json({
        error: 'Cannot delete customer with active loans. Close all loans first.'
      });
    }

    const result = await pool.query(
      'DELETE FROM customers WHERE id = $1 RETURNING *', [id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Customer not found' });

    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    console.error('Delete customer error:', err.message);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

// GET customer loan history
router.get('/:id/history', async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await pool.query(`SELECT * FROM customers WHERE id = $1`, [id]);
    if (customer.rows.length === 0) return res.status(404).json({ error: 'Customer not found' });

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
  } catch (err) {
    console.error('Get customer history error:', err.message);
    res.status(500).json({ error: 'Failed to fetch customer history' });
  }
});

module.exports = router;