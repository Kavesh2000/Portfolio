# Leave Management System

A simple Leave Management System built with **Node.js**, **Express**, **Microsoft SQL Server**, and vanilla **HTML/CSS/JavaScript**.

## Features

- Role-based authentication (Admin / HR / HOD / Employee)
- Leave request workflow with approval routing
- Employee management (add/edit/reset password/leave balance)
- Leave dashboards and history pages for each role

## Setup

1. Install dependencies:

```bash
npm install
```

2. Set up your SQL Server database:

- Create a database named `LeaveApp-db`
- Ensure user `realm` has access to it
- Run the SQL script in `db/init.sql` to create tables and seed sample users.

3. Copy `.env.example` to `.env` and configure connection settings (already done with your provided credentials).

4. Start the server:

```bash
npm start
```

5. Open a browser and go to:

```
http://localhost:3000
```

## Default Sample Accounts (from seed data)

- Admin: `admin@example.com / 1234`
- HR: `hr@example.com / 1234`
- HOD: `hod@example.com / 1234`
- Employee: `employee@example.com / 1234`

> **Note**: If you see "Invalid credentials" error and the database was already initialized with old seed data, run:
> ```bash
> node fix_admin_credentials.js
> ```
> This will update the admin user with correct email and password.

## Notes

- This is a starter implementation and may be extended with better validation, UI polish, and security hardening.
