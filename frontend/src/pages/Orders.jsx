import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useShop } from "../Context/shop";
import { api } from "../lib/api";
import { productImage } from "../lib/image";
import { formatPrice } from "../lib/store";

const STEPS = ["Order Placed", "Packing", "Shipped", "Out for Delivery", "Delivered"];
const METHOD_LABELS = { COD: "Cash on delivery", Stripe: "Card", Razorpay: "Razorpay" };

const Progress = ({ status }) => {
  const current = STEPS.indexOf(status);
  return (
    <div>
      <p className="font-semibold">{status}</p>
      <div className="mt-2 flex gap-1.5" role="img" aria-label={`Step ${current + 1} of ${STEPS.length}`}>
        {STEPS.map((step, i) => (
          <span key={step} className={`h-1.5 flex-1 rounded-full ${i <= current ? "bg-good" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
};

const Order = ({ order }) => (
  <li className="fade-up rounded-2xl border border-line p-5 sm:p-7">
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 className="text-xl">
        {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
      </h2>
      <p className="text-soft">
        {METHOD_LABELS[order.paymentMethod]}:{" "}
        {order.payment ? (
          <span className="font-medium text-good">paid</span>
        ) : order.paymentMethod === "COD" ? (
          "pay on arrival"
        ) : (
          <span className="font-medium text-danger">payment not completed</span>
        )}
      </p>
    </div>
    <ul className="my-6 grid gap-4 sm:grid-cols-2">
      {order.items.map((item) => (
        <li key={item._id + item.size} className="flex items-center gap-4">
          <img src={productImage(item.image?.[0], 160)} alt="" className="h-20 w-[70px] rounded-lg bg-mist object-cover" />
          <div>
            <Link to={`/product/${item._id}`} className="font-medium hover:underline">{item.name}</Link>
            <p className="text-sm text-soft">Size {item.size}, qty {item.quantity}</p>
            <p className="tabular-nums">{formatPrice(item.price)}</p>
          </div>
        </li>
      ))}
    </ul>
    <div className="grid items-end gap-5 border-t border-line pt-5 sm:grid-cols-[1fr_auto]">
      <Progress status={order.status} />
      <p className="text-lg font-semibold tabular-nums">Total {formatPrice(order.amount)}</p>
    </div>
  </li>
);

const Orders = () => {
  const { token, signOut } = useShop();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const data = await api("/order/userorders", { body: {}, token });
      setOrders(data.orders);
      setError("");
    } catch (failure) {
      if (failure.status === 401) signOut();
      else setError(failure.message);
    }
    // signOut is recreated on every render but only touches state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    // State is only set once the request has finished.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (token) refresh();
  }, [token, refresh]);

  if (!token) return <Navigate to="/login?next=/orders" replace />;

  return (
    <div className="shell max-w-5xl pt-10 lg:pt-14">
      <title>Your orders | Forever</title>
      <div className="flex items-center justify-between gap-4">
        <h1 className="title">Your orders</h1>
        {orders?.length > 0 && (
          <button type="button" className="btn-line" onClick={refresh}>Refresh</button>
        )}
      </div>
      <div className="mt-8">
        {error ? (
          <div role="alert">
            <p className="text-lg">{error}</p>
            <button type="button" className="btn-ink mt-5" onClick={refresh}>Try again</button>
          </div>
        ) : !orders ? (
          <div className="skeleton h-56" aria-label="Loading orders" />
        ) : orders.length === 0 ? (
          <>
            <p className="text-lg text-soft">You haven't ordered anything yet.</p>
            <Link to="/collection" className="btn-ink mt-6">Browse clothing</Link>
          </>
        ) : (
          <ul className="flex flex-col gap-5">
            {orders.map((order) => <Order key={order._id} order={order} />)}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Orders;
