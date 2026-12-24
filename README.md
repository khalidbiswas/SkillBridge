# SkillBridge — Course Enrollment Platform

A full-stack course enrollment platform where students can browse and enroll in courses with SSLCommerz Sandbox payments, instructors can manage their courses, and admins can oversee users, roles, and platform revenue.

## Live Links & Repository
- **Frontend (Vercel):** https://client-seven-omega-66.vercel.app
- **Backend API (Render):** https://skillbridge-vxdt.onrender.com
- **GitHub Repository (Monorepo — `client/` & `server/`):** https://github.com/khalidbiswas/SkillBridge

## Roles & Features
- **Student:** Browse, search, filter, sort, and paginate courses; enroll in courses; pay via SSLCommerz Sandbox; view enrollment and payment history.
- **Instructor:** Create, view, and delete own courses; track seat counts and enrollments.
- **Admin:** View live platform statistics (total users, courses, enrollments, paid revenue); manage users (update roles, block/unblock accounts).
- **Security & Auth:** JWT authentication, Role-Based Access Control (RBAC) via `verifyToken` and `verifyRole` middleware, ownership checks on enrollments and payments.

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **Payment Gateway:** SSLCommerz Sandbox
- **Deployment:** Vercel (frontend), Render (backend)

## Test Login Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `jhon@doe.com` | `123456` |
| **Instructor** | `instructor@test.com` | `password123` |
| **Admin** | `student@test.com` | `password123` |

## Technical Decisions
- **Token Storage:** JWT tokens are stored and verified across the cross-domain Vercel/Render setup to keep private routes (`/dashboard`, role-protected actions) working smoothly on page reloads without losing session state.
- **Server-Side Payment Verification:** Before marking an enrollment as `Paid` / `Approved` or incrementing `enrolledCount`, the backend verifies the transaction directly with SSLCommerz using `val_id` so payment status cannot be spoofed from the client.

## Run Locally
1. Clone the repo and install dependencies in both `server/` and `client/`:
   ```bash
   cd server && npm install
   cd ../client && npm install