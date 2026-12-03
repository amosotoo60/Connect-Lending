# Connect Lending

A full-stack loan management system (MVP) for tracking customers, loans, repayments, overdue accounts and expenses, with reporting and email alerts.

## Features

- Customer and loan management
- Repayment recording and schedules
- Overdue account tracking
- Expense tracking
- Reports
- JWT authentication with bcrypt-hashed passwords
- Email alerts via Resend

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | PostgreSQL (`pg`) |
| Auth / email | JWT, bcrypt, Resend |

## Run locally

```bash
git clone https://github.com/amosotoo60/Connect-Lending.git
cd Connect-Lending
```

**Backend**

```bash
cd backend
npm install
# create a .env file with the values below
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

### Environment variables (backend `.env`)

```
DATABASE_URL=postgresql://user:password@localhost:5432/connect_lending
JWT_SECRET=change-me
RESEND_API_KEY=your-resend-key
PORT=5000
```

Never commit `.env`. Make sure it is listed in `.gitignore`.

## Author

Amos Otoo · [GitHub](https://github.com/amosotoo60)
