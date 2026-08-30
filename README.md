# FRONTEND

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


# BACKEND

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