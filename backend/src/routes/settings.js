const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET all settings
router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT key, value FROM settings ORDER BY key ASC'
  );
  const settings = {};
  result.rows.forEach(row => { settings[row.key] = row.value; });
  res.json(settings);
});

// PUT update settings
router.put('/', async (req, res) => {
  const updates = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    for (const [key, value] of Object.entries(updates)) {
      await client.query(
        `INSERT INTO settings (key, value)
         VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE
         SET value = $2, updated_at = NOW()`,
        [key, value]
      );
    }
    await client.query('COMMIT');
    res.json({ message: 'Settings updated successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

module.exports = router;