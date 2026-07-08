# Employee/HR Management System (MERN Stack)

A full-stack HR management app with role-based access (Admin / Manager / Employee), employee records, leave requests, and attendance tracking.

## Tech Stack
- **MongoDB** + Mongoose — data storage
- **Express.js** — REST API
- **React** (CRA) + React Router — frontend
- **Node.js** — runtime
- **JWT + bcrypt** — authentication & password hashing

## Features
- JWT authentication (register/login) with hashed passwords
- Role-based access control: `admin`, `manager`, `employee`
- Employee CRUD: admins add/update/deactivate staff; employees view/edit their own basic info
- Leave management: employees apply for leave; admins/managers approve or reject
- Attendance: employees check in/out daily; admins/managers view team records
- Search & filter employees by name, email, department
- **Email notifications** (via Nodemailer): welcome email on registration/account creation, leave-request alert to admins/managers, approval/rejection notice to the employee

## Project Structure
```
hr-management-system/
├── backend/
│   ├── config/db.js
│   ├── models/          (User, Leave, Attendance)
│   ├── middleware/auth.js
│   ├── controllers/
│   ├── routes/
│   └── server.js
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.js
        ├── components/  (Navbar, PrivateRoute)
        └── pages/       (Login, Register, Dashboard, Employees, LeaveRequests, Attendance)
```

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI (local Mongo or MongoDB Atlas connection string) and JWT_SECRET
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm start
```
Frontend runs at `http://localhost:3000`.

### 3. Email notifications (optional but recommended)
The app sends emails via Nodemailer for: welcome messages, new leave-request alerts (to admins/managers), and leave approval/rejection notices (to the employee).

- **Quick local testing (no real email account needed):** leave `EMAIL_DEV_MODE=true` in `.env`. Emails will just be printed to the backend console instead of being sent.
- **Sending real emails with Gmail:**
  1. Enable 2-Step Verification on the Google account.
  2. Generate an [App Password](https://myaccount.google.com/apppasswords).
  3. In `.env`, set `SMTP_USER` to the Gmail address and `SMTP_PASS` to the 16-character app password (not the normal login password).
  4. Set `EMAIL_DEV_MODE=false`.
- Any other SMTP provider (SendGrid, Mailgun, Outlook, AWS SES) works too — just update `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` accordingly.
- Email sending failures are logged but never block the underlying action (registration/leave approval still succeed even if the email fails).

### 4. Create your first admin
By default, `/api/auth/register` always creates an `employee`. To get an admin account:
1. Register a normal account through the UI.
2. In MongoDB (Atlas UI, Compass, or `mongosh`), manually update that user's `role` field to `"admin"`.
3. Log out and back in — you'll now see the Employees management page and leave/attendance approval controls.

From then on, that admin can create other admins/managers/employees directly from the **Employees** page.

## API Overview

| Method | Route | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register (always as employee) |
| POST | /api/auth/login | Public | Login, returns JWT |
| GET | /api/auth/me | Authenticated | Current user profile |
| GET | /api/employees | Admin/Manager | List employees (search/filter) |
| POST | /api/employees | Admin | Create employee |
| PUT | /api/employees/:id | Self/Admin | Update employee |
| DELETE | /api/employees/:id | Admin | Deactivate employee |
| POST | /api/leaves | Authenticated | Apply for leave |
| GET | /api/leaves | Authenticated | View leave requests (own or all) |
| PUT | /api/leaves/:id/review | Admin/Manager | Approve/reject leave |
| POST | /api/attendance/checkin | Authenticated | Check in |
| POST | /api/attendance/checkout | Authenticated | Check out |
| GET | /api/attendance | Authenticated | View attendance history |

## Next steps / ideas to extend
- Payroll module (salary slips, deductions)
- Email notifications (Nodemailer) on leave approval/rejection
- Charts on the dashboard (attendance trends, department headcount) using Recharts
- Unit tests with Jest + Supertest
- Deploy backend on Render, frontend on Vercel, DB on MongoDB Atlas
