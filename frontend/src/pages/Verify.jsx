import { useEffect } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useShop } from "../Context/shop";
import { api } from "../lib/api";

const Verify = () => {
  const { token, clearCart } = useShop();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get("orderId");

  useEffect(() => {
    if (!token || !orderId) return;
    let active = true;

    api("/order/verifyStripe", { body: { orderId }, token })
      .then(() => {
        if (!active) return;
        clearCart();
        toast.success("Payment received. Thank you!");
        navigate("/orders", { replace: true });
      })
      .catch((error) => {
        if (!active) return;
        toast.error(error.message);
        navigate("/cart", { replace: true });
      });

    return () => {
      active = false;
    };
    // Runs once per order; the callbacks only wrap state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, orderId]);

  if (!orderId) return <Navigate to="/" replace />;
  if (!token) return <Navigate to="/login?next=/orders" replace />;

  return (
    <div role="status" className="shell flex items-center gap-4 py-28 text-xl font-semibold">
      <span className="h-7 w-7 animate-spin rounded-full border-4 border-line border-t-ink" />
      Checking your payment
    </div>
  );
};

export default Verify;
