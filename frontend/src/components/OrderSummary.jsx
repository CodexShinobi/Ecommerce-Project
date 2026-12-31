import { useShop } from "../Context/shop";
import { DELIVERY_FEE, formatPrice } from "../lib/store";

const OrderSummary = () => {
  const { subtotal } = useShop();

  return (
    <dl className="grid grid-cols-[1fr_auto] gap-y-3 tabular-nums">
      <dt>Subtotal</dt>
      <dd className="text-right">{formatPrice(subtotal)}</dd>
      <dt>Delivery</dt>
      <dd className="text-right">{formatPrice(DELIVERY_FEE)}</dd>
      <dt className="border-t border-line pt-3 text-lg font-semibold">Total</dt>
      <dd className="border-t border-line pt-3 text-right text-lg font-semibold">
        {formatPrice(subtotal + DELIVERY_FEE)}
      </dd>
    </dl>
  );
};

export default OrderSummary;
