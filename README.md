# PESCE Leave Management System

A web-based leave management system for faculty and administrators at PESCE. Faculty can submit leave requests and arrange class substitutions, while Heads of Department (HODs) and the Principal review requests through role-based dashboards.

## Features

- JWT-based authentication with Faculty, HOD, and Principal roles.
- Faculty leave requests, leave-balance tracking, and approval workflows.
- Class substitution assignments and real-time notifications using Socket.IO.
- Departmental and institution-wide dashboards with leave analytics.
- Holiday calendar and announcements.
- Document uploads, email notifications, and PDF/Excel reporting.

## Technology

- Frontend: React, Vite, React Router, Axios, Recharts.
- Backend: Node.js, Express, Mongoose, Socket.IO.
- Database: MongoDB.

## Prerequisites

- Node.js and npm.
- A MongoDB instance, local or hosted.
- Cloudinary credentials for cloud-based document uploads (optional).
- SMTP credentials for email delivery (optional).

## Getting Started

### 1. Configure the backend

```bash
cd backend
npm install
```

Create `backend/.env` with your own values:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/leave_management
JWT_SECRET=replace-with-a-long-random-secret
PORT=5001

# Optional: required for Cloudinary uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional: configure SMTP to send email
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USERNAME=
EMAIL_PASSWORD=
```

The frontend currently sends API requests to `http://localhost:5001/api`, so the backend `PORT` is set to `5001` above. If you use another port, update the API base URL in `frontend/src/services/api.js` to match.

Start the backend:

```bash
npm run dev
```

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

## Seed Data

The backend includes seed data under `backend/seedData`. To seed users, run this from the `backend` directory:

```bash
node seed.js
```

**Warning:** `seed.js` deletes all existing user records before creating seeded users. Do not run it against a database containing user data you need to keep.

## Other Commands

From `frontend`:

```bash
npm run build
npm run lint
npm run preview
```

From `backend`:

```bash
npm start
```

The backend currently does not have an automated test suite configured.