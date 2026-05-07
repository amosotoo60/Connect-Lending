const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all expenses
router.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT * FROM expenses ORDER BY expense_date DESC`
  );
  res.json(result.rows);
});

// GET expenses summary
router.get('/summary', async (req, res) => {
  const total = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total_expenses FROM expenses`
  );

  const byCategory = await pool.query(
    `SELECT category,
      COALESCE(SUM(amount), 0) AS total,
      COUNT(*) AS count
     FROM expenses
     GROUP BY category
     ORDER BY total DESC`
  );

  const byMonth = await pool.query(
    `SELECT
      TO_CHAR(expense_date, 'Mon YYYY') AS month,
      TO_CHAR(expense_date, 'YYYY-MM') AS month_key,
      COALESCE(SUM(amount), 0) AS total
     FROM expenses
     GROUP BY month, month_key
     ORDER BY month_key ASC`
  );

  const collected = await pool.query(
    `SELECT COALESCE(SUM(amount_paid), 0) AS total_collected FROM payments`
  );

  const disbursed = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total_disbursed FROM loans`
  );

  const totalExpenses = parseFloat(total.rows[0].total_expenses);
  const totalCollected = parseFloat(collected.rows[0].total_collected);
  const totalDisbursed = parseFloat(disbursed.rows[0].total_disbursed);
  const grossProfit = totalCollected - totalDisbursed;
  const netProfit = grossProfit - totalExpenses;

  res.json({
    total_expenses: totalExpenses,
    gross_profit: grossProfit,
    net_profit: netProfit,
    total_collected: totalCollected,
    total_disbursed: totalDisbursed,
    by_category: byCategory.rows,
    by_month: byMonth.rows
  });
});

// POST create expense
router.post('/', async (req, res) => {
  const { title, amount, category, expense_date, notes } = req.body;

  if (!title || !amount || !category || !expense_date) {
    return res.status(400).json({ error: 'Title, amount, category and date are required' });
    if (parseFloat(amount) <= 0) {
      return res.status(400).json({ error: 'Expense amount must be greater than zero' });
    }
  }

  const result = await pool.query(
    `INSERT INTO expenses (title, amount, category, expense_date, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [title, amount, category, expense_date, notes]
  );

  await pool.query(
    `INSERT INTO audit_logs (action, table_name, record_id, details)
     VALUES ($1, $2, $3, $4)`,
    ['EXPENSE_RECORDED', 'expenses', result.rows[0].id, JSON.stringify({ title, amount, category })]
  );

  res.status(201).json(result.rows[0]);
});

// DELETE expense
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    `DELETE FROM expenses WHERE id = $1 RETURNING *`, [id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Expense not found' });
  }
  res.json({ message: 'Expense deleted' });
});

module.exports = router;