import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";
import ShopProvider from "./Context/ShopContext";
import Layout from "./components/Layout";
import ErrorPage from "./pages/ErrorPage";
import Home from "./pages/Home";

const page = (load) => async () => ({ Component: (await load()).default });

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <div className="min-h-screen" />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/collection", lazy: page(() => import("./pages/Collection")) },
      { path: "/product/:productId", lazy: page(() => import("./pages/Product")) },
      { path: "/wishlist", lazy: page(() => import("./pages/Wishlist")) },
      { path: "/about", lazy: page(() => import("./pages/About")) },
      { path: "/contact", lazy: page(() => import("./pages/Contact")) },
      { path: "/cart", lazy: page(() => import("./pages/Cart")) },
      { path: "/login", lazy: page(() => import("./pages/Login")) },
      { path: "/place-order", lazy: page(() => import("./pages/PlaceOrder")) },
      { path: "/orders", lazy: page(() => import("./pages/Orders")) },
      { path: "/verify", lazy: page(() => import("./pages/Verify")) },
      { path: "*", element: <ErrorPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ShopProvider>
      <RouterProvider router={router} />
      <ToastContainer
        position="bottom-center"
        autoClose={3500}
        hideProgressBar
        limit={3}
      />
    </ShopProvider>
  </StrictMode>
);
