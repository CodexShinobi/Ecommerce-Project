import { Outlet, ScrollRestoration } from "react-router-dom";
import { useShop } from "../Context/shop";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import SearchPanel from "./SearchPanel";

const Layout = () => {
  const { status } = useShop();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="btn-ink fixed left-4 top-2 z-50 -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      {status === "offline" && (
        <p role="status" className="bg-marigold px-4 py-2 text-center text-sm font-medium">
          Our store server is offline. You can browse, but checkout is paused.
        </p>
      )}
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <SearchPanel />
      <ScrollRestoration />
    </div>
  );
};

export default Layout;
