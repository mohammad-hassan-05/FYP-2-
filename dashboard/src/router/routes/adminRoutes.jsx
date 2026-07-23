import { lazy } from "react";
const AdminDashboard = lazy(
  () => import("../../views/admin/AdminDashboard.jsx"),
);
const Orders = lazy(() => import("../../views/admin/Orders.jsx"));
const Category = lazy(() => import("../../views/admin/Category.jsx"));
const FeaturedProducts = lazy(() => import("../../views/admin/FeaturedProducts.jsx"));
const Coupons = lazy(() => import("../../views/admin/Coupons.jsx"));
const AdminReturns = lazy(() => import("../../views/admin/Returns.jsx"));
const Sellers = lazy(() => import("../../views/admin/Sellers.jsx"));
const PaymentRequest = lazy(
  () => import("../../views/admin/PaymentRequest.jsx"),
);
const DeactiveSellers = lazy(() => import("../../views/admin/DeactiveSellers"));
const SellerRequest = lazy(() => import("../../views/admin/SellerRequest"));
const SellerDetails = lazy(() => import("../../views/admin/SellerDetails"));
const ChatSeller = lazy(() => import("../../views/admin/ChatSeller"));
const OrderDetails = lazy(() => import("../../views/admin/OrderDetails"));
export const adminRoutes = [
  {
    path: "admin/dashboard",
    element: <AdminDashboard />,
    role: "admin",
  },
  {
    path: "admin/dashboard/orders",
    element: <Orders />,
    role: "admin",
  },
  {
    path: "admin/dashboard/category",
    element: <Category />,
    role: "admin",
  },
  {
    path: "admin/dashboard/sellers",
    element: <Sellers />,
    role: "admin",
  },
  {
    path: "admin/dashboard/payment-request",
    element: <PaymentRequest />,
    role: "admin",
  },
  {
    path: "admin/dashboard/deactive-sellers",
    element: <DeactiveSellers />,
    role: "admin",
  },
  {
    path: "admin/dashboard/sellers-request",
    element: <SellerRequest />,
    role: "admin",
  },
  {
    path: "admin/dashboard/seller/details/:sellerId",
    element: <SellerDetails />,
    role: "admin",
  },
  {
    path: "admin/dashboard/chat-sellers",
    element: <ChatSeller />,
    role: "admin",
  },
  {
    path: "admin/dashboard/chat-sellers/:sellerId",
    element: <ChatSeller />,
    role: "admin",
  },
  {
    path: "admin/dashboard/order/details/:orderId",
    element: <OrderDetails />,
    role: "admin",
  },
  {
    path: "admin/dashboard/featured-products",
    element: <FeaturedProducts />,
    role: "admin",
  },
  {
    path: "admin/dashboard/coupons",
    element: <Coupons />,
    role: "admin",
  },
  {
    path: "admin/dashboard/returns",
    element: <AdminReturns />,
    role: "admin",
  },
];
