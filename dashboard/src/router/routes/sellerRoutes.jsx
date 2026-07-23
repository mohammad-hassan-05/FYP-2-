import { lazy } from "react";

const SellerDashboard = lazy(
  () => import("../../views/seller/SellerDashboard.jsx"),
);
const AddProduct = lazy(() => import("../../views/seller/AddProduct.jsx"));
const Products = lazy(() => import("../../views/seller/Products.jsx"));

const DiscountProduct = lazy(
  () => import("./../../views/seller/DiscountProduct"),
);
const Orders = lazy(() => import("../../views/seller/Orders.jsx"));
const Payments = lazy(() => import("../../views/seller/Payments.jsx"));
const SellerToAdmin = lazy(
  () => import("../../views/seller/SellerToAdmin.jsx"),
);
const SellerToCustomer = lazy(
  () => import("../../views/seller/SellerToCustomer.jsx"),
);
const Profile = lazy(() => import("../../views/seller/Profile.jsx"));
const EditProduct = lazy(() => import("../../views/seller/EditProduct.jsx"));
const OrderDetails = lazy(() => import("../../views/seller/OrderDetails.jsx"));
const SellerReturns = lazy(() => import("../../views/seller/Returns.jsx"));
const CustomizationOrders = lazy(
  () => import("../../views/seller/CustomizationOrders.jsx"),
);
const Pending = lazy(() => import("./../../views/Pending"));
const Deactive = lazy(() => import("./../../views/Deactive"));
export const sellerRoutes = [
  {
    path: "/seller/account-pending",
    element: <Pending />,
    ability: "seller",
  },
  {
    path: "/seller/account-deactive",
    element: <Deactive />,
    ability: "seller",
  },
  {
    path: "/seller/dashboard",
    element: <SellerDashboard />,
    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/add-product",
    element: <AddProduct />,

    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/edit-product/:productId",
    element: <EditProduct />,

    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/products",
    element: <Products />,

    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/discount-product",
    element: <DiscountProduct />,

    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/orders",
    element: <Orders />,

    role: "seller",
    visibility: ["active", "deactive"],
  },
  {
    path: "/seller/dashboard/customization-orders",
    element: <CustomizationOrders />,
    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/orders/details/:orderId",
    element: <OrderDetails />,

    role: "seller",
    visibility: ["active", "deactive"],
  },
  {
    path: "/seller/dashboard/payments",
    element: <Payments />,

    role: "seller",
    status: "active",
  },

  {
    path: "/seller/dashboard/chat-support",
    element: <SellerToAdmin />,
    role: "seller",
    visibility: ["active", "deactive", "pending"],
  },
  {
    path: "/seller/dashboard/chat-customer/:customerId",
    element: <SellerToCustomer />,

    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/chat-customer",
    element: <SellerToCustomer />,

    role: "seller",
    status: "active",
  },
  {
    path: "/seller/dashboard/profile",
    element: <Profile />,

    role: "seller",
    // status: "active",
    visibility: ["active", "deactive", "pending"],
  },
  {
    path: "/seller/dashboard/returns",
    element: <SellerReturns />,
    role: "seller",
    visibility: ["active", "deactive"],
  },
];
