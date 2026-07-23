import MainLayout from "../../layout/MainLayout.jsx";
import { privateRoutes } from "./privateRoutes.js";
import ProtectRoutes from "./ProtectRoutes.jsx";
export const getRoutes = () => {
  privateRoutes.map((r) => {
    r.element = <ProtectRoutes route={r}>{r.element}</ProtectRoutes>;
  });

  return {
    path: "/",
    element: <MainLayout />,
    children: privateRoutes,
  };
};
