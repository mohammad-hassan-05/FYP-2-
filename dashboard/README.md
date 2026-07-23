# Noor-e-Bazaar — Seller & Admin Dashboard

Dashboard for **sellers** and **administrators** in the Noor-e-Bazaar multi-vendor platform. Built with **React**, **Vite**, **Redux Toolkit**, **Tailwind CSS**, and **Socket.IO**.

## Features

### Seller
- Product management (add, edit, discount, customization)
- Orders, customization orders, and returns
- Stripe Connect onboarding and wallet / withdrawals
- Live chat with customers and admin support
- Profile and shop info

### Admin
- Seller approval (pending → active / deactive)
- Categories, coupons, featured products
- Order and return management
- Withdrawal (payout) confirmation
- Live chat with sellers

## Tech Stack

- React 18 · Vite · React Router · Redux Toolkit  
- Axios · Socket.IO Client · Tailwind CSS · ApexCharts  

## Prerequisites

- Node.js (v18+)
- [Backend API](https://github.com/sharjeel-coder/noor-e-bazaar-backend) running on **http://localhost:5000**

## Setup

```bash
git clone https://github.com/sharjeel-coder/noor-e-bazaar-dashboard.git
cd noor-e-bazaar-dashboard

npm install

npm run dev
```

App runs at **http://localhost:5173**

## URLs

| Role | Login | After login |
|------|-------|-------------|
| Seller | `/login` | `/seller/dashboard` (if status = active) |
| Admin | `/admin/login` | `/admin/dashboard` |

**Pending sellers** are redirected to `/seller/account-pending` until admin approves them.

## Backend Connection

API base URL in `src/api/api.js`:

```
http://localhost:5000/api
```

Socket: `http://localhost:5000` (`src/utils/utils.js`)

## Stripe Connect Return URLs

After seller onboarding, Stripe redirects to:

- Success: `http://localhost:5173/success?activeCode=...`
- Refresh: `http://localhost:5173/refresh`

Set `DASHBOARD_URL=http://localhost:5173` in backend `.env`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (port 5173) |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Related Repositories

- [Backend API](https://github.com/sharjeel-coder/noor-e-bazaar-backend)  
- [Customer Frontend](https://github.com/sharjeel-coder/noor-e-bazaar-frontend)  

## Author

Final Year Project — **Noor-e-Bazaar: Multi-vendor E-Commerce Platform**
