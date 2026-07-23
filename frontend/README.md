# Noor-e-Bazaar — Customer Frontend

Customer-facing web store for **Noor-e-Bazaar**, a multi-vendor e-commerce platform. Built with **React**, **Redux Toolkit**, **Tailwind CSS**, **Stripe Elements**, and **Socket.IO**.

## Features

- Browse shops, categories, and product details
- Product customization options
- Shopping cart and wishlist
- Checkout, coupons, and shipping
- Payment: **Stripe** or **Cash on Delivery**
- Customer dashboard: orders, returns, addresses, chat with sellers
- Real-time order and refund notifications

## Tech Stack

- React 18 · React Router · Redux Toolkit  
- Axios · Stripe.js · Socket.IO Client · Tailwind CSS  

## Prerequisites

- Node.js (v18+)
- [Backend API](https://github.com/sharjeel-coder/noor-e-bazaar-backend) running on **http://localhost:5000**
- Stripe publishable key (test mode)

## Setup

```bash
git clone https://github.com/sharjeel-coder/noor-e-bazaar-frontend.git
cd noor-e-bazaar-frontend

npm install

copy .env.example .env
# Add REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...

npm start
```

App runs at **http://localhost:3000**

## Environment Variables

Create `.env` from `.env.example`:

| Variable | Description |
|----------|-------------|
| `REACT_APP_STRIPE_PUBLIC_KEY` | Stripe publishable key |

**Never commit `.env` to GitHub.**

## Backend Connection

API base URL is configured in `src/api/api.js`:

```
http://localhost:5000/api
```

Socket server: `http://localhost:5000` (`src/socket.js`)

Ensure the backend CORS allows `http://localhost:3000`.

## Main Routes

| Path | Page |
|------|------|
| `/` | Home |
| `/login`, `/register` | Auth |
| `/shops`, `/product/detail/:slug` | Catalog |
| `/card` | Shopping cart |
| `/shipping` | Checkout shipping |
| `/payment` | Stripe / COD |
| `/dashboard` | Customer account |
| `/dashboard/my-orders` | Orders |
| `/dashboard/chat` | Seller chat |

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Development server (port 3000) |
| `npm run build` | Production build |

## Related Repositories

- [Backend API](https://github.com/sharjeel-coder/noor-e-bazaar-backend)  
- [Seller/Admin Dashboard](https://github.com/sharjeel-coder/noor-e-bazaar-dashboard)  

## Author

Final Year Project — **Noor-e-Bazaar: Multi-vendor E-Commerce Platform**
