# Todo Command Center Backend

MERN backend for the Todo frontend.

## Install
npm install

## Configure
Copy `.env.example` to `.env`.

## Run
npm run dev

Server: http://localhost:5000

## API
POST /api/auth/signup
POST /api/auth/login
GET /api/auth/me

GET /api/tasks
POST /api/tasks
PATCH /api/tasks/:id
DELETE /api/tasks/:id

GET /api/analytics/dashboard
GET /api/analytics/weekly
GET /api/analytics/monthly

Protected endpoints use:
Authorization: Bearer YOUR_JWT
