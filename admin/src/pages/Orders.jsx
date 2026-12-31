import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { formatPrice, request } from "../api";

const STATUSES = ["Order Placed", "Packing", "Shipped", "Out for Delivery", "Delivered"];

const Orders = () => {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    request("post", "/order/list", {})
      .then((data) => setOrders(data.orders))
      .catch((failure) => setError(failure.message));
  }, []);

  const changeStatus = async (orderId, status) => {
    try {
      await request("post", "/order/status", { orderId, status });
      setOrders((current) =>
        current.map((order) => (order._id === orderId ? { ...order, status } : order))
      );
      toast.success("Order status updated");
    } catch (failure) {
      toast.error(failure.message);
    }
  };

  if (error) return <p role="alert">{error}</p>;
  if (!orders) return <p role="status">Loading orders…</p>;

  return (
    <>
      <h1 className="mb-6">Orders ({orders.length})</h1>
      {orders.length === 0 && <p className="text-soft">Orders will appear here as customers place them.</p>}
      <ul className="flex flex-col gap-4">
        {orders.map((order) => {
          const { address } = order;
          const unpaid = !order.payment && order.paymentMethod !== "COD";
          return (
            <li key={order._id} className="card grid gap-6 p-5 md:grid-cols-[2fr_1.5fr_1fr]">
              <div>
                <p className="text-sm text-soft">{new Date(order.date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                <ul className="mt-2">
                  {order.items.map((item) => (
                    <li key={item._id + item.size} className="py-0.5">
                      <span className="font-medium">{item.name}</span>{" "}
                      <span className="text-soft">size {item.size}, qty {item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <address className="not-italic">
                <p className="font-medium">{address.firstName} {address.lastName}</p>
                <p>{address.street}</p>
                <p>{address.city}, {address.state} {address.zipcode}</p>
                <p>{address.country}</p>
                <a className="underline" href={`tel:${address.phone}`}>{address.phone}</a>
              </address>
              <div>
                <p className="text-xl font-bold tabular-nums">{formatPrice(order.amount)}</p>
                <p className={order.payment ? "text-good" : unpaid ? "text-danger" : "text-soft"}>
                  {order.paymentMethod}, {order.payment ? "paid" : unpaid ? "payment not completed" : "collect on delivery"}
                </p>
                <select
                  aria-label="Order status"
                  value={order.status}
                  onChange={(event) => changeStatus(order._id, event.target.value)}
                  className="field mt-3"
                >
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
};

export default Orders;
