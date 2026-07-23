import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";

// import App from "./App.jsx";
import { BrowserRouter, RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
const App = lazy(() => import("./App.jsx"));
import store from "./store/index";
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider store={store}>
      <Suspense fallback={<div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100vh',background:'#e8f5ee',fontSize:'16px',color:'#1a6b3c'}}>Loading...</div>}>
        <App />
        <Toaster
          toastOptions={{
            position: "top-right",
            style: {
              background: "#238046",
              color: "white",
            },
          }}
        />
      </Suspense>
    </Provider>
  </BrowserRouter>
);
// import React, { Suspense, lazy } from "react";
// import { createRoot } from "react-dom/client"; // ✅ correct
// import { BrowserRouter } from "react-router-dom";

// const App = lazy(() => import("./App.jsx"));

// createRoot(document.getElementById("root")).render(
//   <BrowserRouter>
//     <Suspense fallback={<div>Loading...</div>}>
//       <App />
//     </Suspense>
//   </BrowserRouter>
// );
