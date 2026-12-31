import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { useShop } from "../Context/shop";
import { formatPrice } from "../lib/store";
import CartLine from "./CartLine";
import Panel from "./Panel";

const CartDrawer = () => {
  const { panel, setPanel, cartLines, cartCount, subtotal } = useShop();
  const close = () => setPanel(null);

  return (
    <Panel open={panel === "cart"} onClose={close} label="Cart">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line py-3 pl-5 pr-3">
          <h2 className="text-xl">Cart ({cartCount})</h2>
          <button type="button" aria-label="Close cart" className="icon-btn" onClick={close}>
            <X size={22} />
          </button>
        </div>

        {cartLines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
            <p className="text-lg">Your cart is empty.</p>
            <Link to="/collection" onClick={close} className="btn-ink">
              Browse clothing
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5">
              {cartLines.map((line) => (
                <CartLine key={line.product._id + line.size} line={line} onNavigate={close} />
              ))}
            </ul>
            <div className="border-t border-line p-5">
              <p className="flex justify-between text-lg font-semibold">
                Subtotal <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </p>
              <p className="mt-1 text-sm text-soft">Delivery is added at checkout.</p>
              <Link to="/place-order" onClick={close} className="btn-ink mt-4 w-full">
                Check out
              </Link>
              <Link to="/cart" onClick={close} className="btn mt-1 w-full hover:underline">
                View cart
              </Link>
            </div>
          </>
        )}
      </div>
    </Panel>
  );
};

export default CartDrawer;
