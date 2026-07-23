import { lazy } from "react";

const Login = lazy(() => import("../../views/auth/Login.jsx"));
const Register = lazy(() => import("../../views/auth/Register.jsx"));
const AdminLogin = lazy(() => import("../../views/auth/AdminLogin.jsx"));
const ForgotPassword = lazy(() => import("../../views/auth/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("../../views/auth/ResetPassword.jsx"));
const AdminForgotPassword = lazy(() => import("../../views/auth/AdminForgotPassword.jsx"));
const AdminResetPassword = lazy(() => import("../../views/auth/AdminResetPassword.jsx"));
const Home = lazy(() => import("../../views/Home.jsx"));
const UnAuthorized = lazy(() => import("../../views/UnAuthorized.jsx"));
const Success = lazy(() => import("../../views/Success"));
const Refresh = lazy(() => import("../../views/Refresh"));

const publicRoutes = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password/:token",
    element: <ResetPassword />,
  },
  {
    path: "/admin/login",
    element: <AdminLogin />,
  },
  {
    path: "/admin/forgot-password",
    element: <AdminForgotPassword />,
  },
  {
    path: "/admin/reset-password/:token",
    element: <AdminResetPassword />,
  },
  {
    path: "/unauthorized",
    element: <UnAuthorized />,
  },
  {
    path: "/success?",
    element: <Success />,
  },
  {
    path: "/refresh",
    element: <Refresh />,
  },
];

export default publicRoutes;
