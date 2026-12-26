# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application built with React, Node.js, Express and PostgreSQL.

## Features

- User registration and login with password hashing and JWT authentication.
- Add, view, edit and delete glucose readings.
- Four daily time slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Input validation for glucose values (40–600 mg/dL).
- Prevents duplicate readings for the same date and time slot.
- Limits users to four readings per day.
- Prevents future-dated readings.
- Daily, month-to-date and previous-month reports.
- Highest, lowest, average and total reading statistics.
- User-specific reading access.

## Tech Stack

**Frontend:** React, Vite, Axios, React Router  
**Backend:** Node.js, Express.js  
**Database:** PostgreSQL  
**Authentication:** JWT, bcryptjs

## Project Structure

```text
sweety/
├── client/
│   └── src/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── .env.example
│   └── server.js
└── README.md
```

## Prerequisites

- Node.js and npm
- PostgreSQL

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/TanmayKumar005/sweety-blood-glucose-tracker
cd sweety
```

### 2. Set up the database

Create a PostgreSQL database named `sweety_db`.

Run the database schema SQL provided in the project setup to create the `users` and `readings` tables.

### 3. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and configure your PostgreSQL credentials and JWT secret.

Start the backend:

```bash
npm run dev
```

The API runs on `http://localhost:5000`.

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL displayed in the terminal, usually `http://localhost:5173`.

### 5. Seed demo data

From the server directory:

```bash
node seed.js
```

Demo credentials:

- Email: `demo@sweety.com`
- Password: `test123456`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| POST | `/api/readings` | Add a reading |
| GET | `/api/readings` | Get user readings |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/mtd?date=YYYY-MM-DD` | Month-to-date report |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Previous-month report |

Reading and report endpoints require a JWT bearer token.

## Validation

- Glucose value is required.
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Only one reading per time slot per day is allowed.
- Maximum four readings per day.
- Future dates are not allowed.
- Users can only access their own readings.

## Security

- Passwords are hashed using bcryptjs.
- Protected API routes use JWT authentication.
- Database queries are parameterized.
- Reading queries are scoped to the authenticated user.

## Notes

This project was developed as a blood glucose tracking assignment. The application is intended for tracking readings and is not a substitute for professional medical advice.
