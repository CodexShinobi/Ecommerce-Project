import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useShop } from "../Context/shop";
import { api } from "../lib/api";
import { load, save } from "../lib/storage";
import { productImage } from "../lib/image";
import { formatPrice } from "../lib/store";
import Field from "../components/Field";
import OrderSummary from "../components/OrderSummary";

const METHODS = [
  ["COD", "Cash on delivery", "Pay when it arrives"],
  ["Stripe", "Card", "Secure payment page by Stripe"],
  ["Razorpay", "Razorpay", "UPI, net banking, wallets and cards"],
];

let razorpayScript;
const loadRazorpay = () =>
  (razorpayScript ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => {
      razorpayScript = undefined;
      reject(new Error("Razorpay couldn't load. Try another payment method."));
    };
    document.head.append(script);
  }));

const PlaceOrder = () => {
  const { token, cartLines, clearCart, status, handleError } = useShop();
  const navigate = useNavigate();
  const [method, setMethod] = useState("COD");
  const [busy, setBusy] = useState(false);
  const [address] = useState(() => load("address", {}));

  if (!token) return <Navigate to="/login?next=/place-order" replace />;

  if (cartLines.length === 0 && !busy) {
    return (
      <div className="shell py-16">
        <h1 className="title">Your cart is empty</h1>
        <Link to="/collection" className="btn-ink mt-7">Browse clothing</Link>
      </div>
    );
  }

  const finish = () => {
    navigate("/orders", { viewTransition: true });
    clearCart();
    toast.success("Order placed. Thank you!");
  };

  const payWithRazorpay = (order) => {
    const checkout = new window.Razorpay({
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      order_id: order.id,
      name: "Forever",
      theme: { color: "#17151a" },
      handler: async (response) => {
        try {
          await api("/order/verifyRazorpay", { body: response, token });
          finish();
        } catch (error) {
          handleError(error);
          setBusy(false);
        }
      },
      modal: {
        ondismiss: () => {
          setBusy(false);
          toast.info("Payment cancelled. Your cart is unchanged.");
        },
      },
    });
    checkout.open();
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    delete form.method;
    save("address", form);
    setBusy(true);

    const body = {
      address: form,
      items: cartLines.map(({ product, size, quantity }) => ({
        _id: product._id,
        size,
        quantity,
      })),
    };

    try {
      if (method === "COD") {
        await api("/order/place", { body, token });
        finish();
      } else if (method === "Stripe") {
        const { session_url } = await api("/order/stripe", { body, token });
        window.location.assign(session_url);
      } else {
        await loadRazorpay();
        const { order } = await api("/order/razorpay", { body, token });
        payWithRazorpay(order);
      }
    } catch (error) {
      setBusy(false);
      handleError(error);
    }
  };

  const field = (name, label, autoComplete, props) => (
    <Field name={name} label={label} autoComplete={autoComplete} defaultValue={address[name]} maxLength={200} {...props} />
  );

  return (
    <form onSubmit={submit} className="shell grid items-start gap-12 pt-10 lg:grid-cols-[1fr_26rem] lg:gap-20 lg:pt-14">
      <title>Checkout | Forever</title>
      <div>
        <h1 className="title">Checkout</h1>
        <h2 className="mt-10 text-2xl">Delivery address</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {field("firstName", "First name", "given-name")}
          {field("lastName", "Last name", "family-name")}
          {field("email", "Email address", "email", { type: "email" })}
          {field("phone", "Phone number", "tel", { type: "tel", pattern: "\\+?[0-9 ]{7,20}", title: "Digits, spaces and + only" })}
          {field("street", "Street address", "street-address", { className: "sm:col-span-2" })}
          {field("city", "City", "address-level2")}
          {field("state", "State", "address-level1")}
          {field("zipcode", "PIN code", "postal-code")}
          {field("country", "Country", "country-name", { defaultValue: address.country || "India" })}
        </div>

        <fieldset className="mt-12">
          <legend><h2 className="text-2xl">Payment</h2></legend>
          <div className="mt-5 flex flex-col gap-3">
            {METHODS.map(([value, label, detail]) => (
              <label key={value} className="flex cursor-pointer items-center gap-4 rounded-xl border border-line p-4 transition-colors hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-mist">
                <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="h-5 w-5 accent-ink" />
                <span>
                  <span className="block font-semibold">{label}</span>
                  <span className="text-sm text-soft">{detail}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="rounded-2xl bg-mist p-6 lg:sticky lg:top-28">
        <h2 className="text-2xl">Your order</h2>
        <ul className="my-5 flex max-h-80 flex-col gap-3 overflow-y-auto">
          {cartLines.map(({ product, size, quantity }) => (
            <li key={product._id + size} className="flex items-center gap-3">
              <img src={productImage(product.image[0], 160)} alt="" className="h-16 w-14 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{product.name}</span>
                <span className="text-sm text-soft">Size {size}, qty {quantity}</span>
              </span>
              <span className="tabular-nums">{formatPrice(product.price * quantity)}</span>
            </li>
          ))}
        </ul>
        <OrderSummary />
        <button type="submit" disabled={busy || status !== "live"} className="btn-ink mt-6 w-full">
          {busy ? "Placing your order…" : method === "COD" ? "Place order" : "Continue to payment"}
        </button>
        {status === "offline" && (
          <p className="mt-3 text-sm">Orders are paused while our store server is offline. Your cart is saved on this device.</p>
        )}
      </div>
    </form>
  );
};

export default PlaceOrder;
