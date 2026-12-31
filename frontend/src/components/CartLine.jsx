import { Link } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { useShop } from "../Context/shop";
import { MAX_QUANTITY, formatPrice } from "../lib/store";
import { productImage } from "../lib/image";

const CartLine = ({ line: { product, size, quantity }, onNavigate }) => {
  const { setQuantity } = useShop();
  const change = (next) => setQuantity(product._id, size, next);

  return (
    <li className="fade-up flex gap-4 border-b border-line py-5">
      <Link to={`/product/${product._id}`} onClick={onNavigate} className="shrink-0">
        <img
          src={productImage(product.image[0], 240)}
          alt=""
          width="96"
          height="111"
          className="h-[111px] w-24 rounded-lg bg-mist object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link to={`/product/${product._id}`} onClick={onNavigate} className="font-medium">
            {product.name}
          </Link>
          <span className="tabular-nums">{formatPrice(product.price * quantity)}</span>
        </div>
        <p className="text-sm text-soft">Size {size}</p>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded-full border border-line">
            <button type="button" aria-label={`Decrease quantity of ${product.name}`} className="grid h-11 w-11 place-items-center disabled:opacity-30" disabled={quantity <= 1} onClick={() => change(quantity - 1)}>
              <Minus size={16} />
            </button>
            <span className="w-6 text-center tabular-nums" aria-live="polite">{quantity}</span>
            <button type="button" aria-label={`Increase quantity of ${product.name}`} className="grid h-11 w-11 place-items-center disabled:opacity-30" disabled={quantity >= MAX_QUANTITY} onClick={() => change(quantity + 1)}>
              <Plus size={16} />
            </button>
          </div>
          <button type="button" aria-label={`Remove ${product.name}, size ${size}`} className="py-2 text-sm text-soft underline underline-offset-4 hover:text-danger" onClick={() => change(0)}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
};

export default CartLine;
