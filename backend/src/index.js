const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('express-async-errors');
require('dotenv').config();

const pool = require('./db/pool');
const customersRouter = require('./routes/customers');
const loansRouter = require('./routes/loans');
const paymentsRouter = require('./routes/payments');
const repaymentsRouter = require('./routes/repayments');
const dashboardRouter = require('./routes/dashboard');
const reportsRouter = require('./routes/reports');
const overdueRouter = require('./routes/overdue');
const expensesRouter = require('./routes/expenses');
const authRouter = require('./routes/auth');
const settingsRouter = require('./routes/settings');
const notificationsRouter = require('./routes/notifications');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/', async (req, res) => {
  const result = await pool.query('SELECT NOW()');
  res.json({
    message: 'ConnectLending API is running',
    db_time: result.rows[0].now
  });
});

// Routes
app.use('/api/customers', customersRouter);
app.use('/api/loans', loansRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/repayments', repaymentsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/overdue', overdueRouter);
app.use('/api/expenses', expensesRouter);
app.use('/api/auth', authRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/notifications', notificationsRouter);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});