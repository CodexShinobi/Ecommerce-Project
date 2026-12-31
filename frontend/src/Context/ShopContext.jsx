import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { api } from "../lib/api";
import { load, save } from "../lib/storage";
import { MAX_QUANTITY } from "../lib/store";
import { ShopContext } from "./shop";

const PREVIEW_AFTER_MS = 4000;

const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState(() => load("products", []));
  // loading → live, or offline when the server can't be reached
  const [status, setStatus] = useState("loading");
  const [cartItems, setCartItems] = useState(() => load("cart", {}));
  const [wishlist, setWishlist] = useState(() => load("wishlist", []));
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [panel, setPanel] = useState(null); // cart | search | menu

  useEffect(() => save("cart", cartItems), [cartItems]);
  useEffect(() => save("wishlist", wishlist), [wishlist]);

  // Shows the last known products at once, then swaps in the live list. With
  // nothing saved, the bundled sample catalogue stands in for a slow server.
  useEffect(() => {
    let settled = false;
    const controller = new AbortController();

    const goOffline = async () => {
      const { default: sample } = await import("../data/catalog.json");
      if (settled) return;
      setProducts((current) => (current.length ? current : sample));
      setStatus("offline");
    };
    const timer = setTimeout(goOffline, PREVIEW_AFTER_MS);

    api("/product/list", { signal: controller.signal })
      .then((data) => {
        settled = true;
        setProducts(data.products);
        setStatus("live");
        save("products", data.products);
      })
      .catch(() => {
        if (!controller.signal.aborted) goOffline();
      })
      .finally(() => clearTimeout(timer));

    return () => {
      settled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const close = () => setPanel(null);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  const signOut = () => {
    localStorage.removeItem("token");
    setToken("");
    setCartItems({});
  };

  const handleError = (error) => {
    if (error.status === 401) signOut();
    toast.error(error.message);
  };

  // A returning customer's saved cart replaces the local copy.
  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (!saved) return;
    api("/cart/get", { body: {}, token: saved })
      .then((data) => setCartItems(data.cartData))
      .catch((error) => {
        if (error.status !== 401) return;
        localStorage.removeItem("token");
        setToken("");
      });
  }, []);

  const signIn = async (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    try {
      const data = await api("/cart/merge", {
        body: { cartData: cartItems },
        token: newToken,
      });
      setCartItems(data.cartData);
    } catch {
      // The local cart is still intact, so signing in continues.
    }
  };

  const setQuantity = (itemId, size, quantity) => {
    const next = Math.max(0, Math.min(MAX_QUANTITY, quantity));

    setCartItems((current) => {
      const sizes = { ...current[itemId], [size]: next };
      if (next === 0) delete sizes[size];
      const cart = { ...current, [itemId]: sizes };
      if (Object.keys(sizes).length === 0) delete cart[itemId];
      return cart;
    });

    if (token) {
      api("/cart/update", {
        body: { itemId, size, quantity: next },
        token,
      }).catch(handleError);
    }
  };

  const addToCart = (itemId, size, quantity = 1) => {
    const current = cartItems[itemId]?.[size] || 0;
    if (current >= MAX_QUANTITY) {
      toast.info(`You can order up to ${MAX_QUANTITY} of each size.`);
      return;
    }
    setQuantity(itemId, size, current + quantity);
    setPanel("cart");
  };

  const toggleWishlist = (id) =>
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [id, ...current]
    );

  const cartLines = useMemo(
    () =>
      products.flatMap((product) =>
        Object.entries(cartItems[product._id] || {})
          .filter(([, quantity]) => quantity > 0)
          .map(([size, quantity]) => ({ product, size, quantity }))
      ),
    [products, cartItems]
  );

  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0
  );

  return (
    <ShopContext
      value={{
        products,
        status,
        cartLines,
        cartCount,
        subtotal,
        addToCart,
        setQuantity,
        clearCart: () => setCartItems({}),
        wishlist,
        toggleWishlist,
        token,
        signIn,
        signOut,
        handleError,
        panel,
        setPanel,
      }}
    >
      {children}
    </ShopContext>
  );
};

export default ShopProvider;
