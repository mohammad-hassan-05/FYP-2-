# Noor-e-Bazaar — Backend API

REST API for **Noor-e-Bazaar**, a multi-vendor e-commerce platform. Built with **Node.js**, **Express**, **MongoDB**, **Socket.IO**, **Stripe Connect**, and **Cloudinary**.

## Features

- Customer, seller, and admin authentication (JWT + cookies)
- Multi-vendor product catalog, categories, and customization
- Shopping cart, wishlist, coupons, and checkout
- Order split: one customer order → multiple seller (author) orders
- Payments: **Stripe Connect** (destination charges) and **Cash on Delivery**
- Seller wallet, withdrawals, and admin payout confirmation
- Returns and Stripe refunds
- Real-time chat (customer–seller, admin–seller) and notifications

## Tech Stack

- Node.js · Express 5 · Mongoose · Socket.IO  
- Stripe · Cloudinary · Nodemailer · bcrypt · JWT  

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally or MongoDB Atlas URI
- Stripe account (test mode)
- Cloudinary account (for images)
- SMTP credentials (optional, for password reset / order emails)

## Setup

```bash
git clone https://github.com/sharjeel-coder/noor-e-bazaar-backend.git
cd noor-e-bazaar-backend

npm install

copy .env.example .env
# Edit .env with your values

npm run server
```

Server runs at **http://localhost:5000** (or `PORT` from `.env`).

## Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `SECRET` | JWT signing secret |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `CLIENT_URL` / `FRONTEND_URL` | Customer app URL (http://localhost:3000) |
| `DASHBOARD_URL` | Seller/admin app URL (http://localhost:5173) |
| `EMAIL_USER` / `EMAIL_PASS` | SMTP for emails |
| `cloud_name` / `api_key` / `api_secret` | Cloudinary credentials |

**Never commit `.env` to GitHub.**

## Create Admin User

```bash
node createAdmin.js
```

Default seed (see `createAdmin.js`): `admin@gbmarket.com` / `Admin@1234` — change after first login in production.

## API Base URL

```
http://localhost:5000/api
```

Main route groups:

- `/api/customer/*` — customer auth  
- `/api/seller-register`, `/api/seller-login` — seller auth  
- `/api/admin-login` — admin auth  
- `/api/home/*` — cart, wishlist, public home  
- `/api/home/order/*` — place order  
- `/api/order/*` — payment, COD, cancel  
- `/api/payment/*` — Stripe Connect, withdrawals  
- `/api/return/*` — returns and refunds  
- `/api/chat/*` — messaging  
- `/api/stripe/webhook` — Stripe webhooks (raw body)  

## Related Repositories

- [Customer Frontend](https://github.com/sharjeel-coder/noor-e-bazaar-frontend) — React (port 3000)  
- [Seller/Admin Dashboard](https://github.com/sharjeel-coder/noor-e-bazaar-dashboard) — Vite React (port 5173)  

## Scripts

| Command | Description |
|---------|-------------|
| `npm run server` | Start API with nodemon |

## Author

Final Year Project — **Noor-e-Bazaar: Multi-vendor E-Commerce Platform**
