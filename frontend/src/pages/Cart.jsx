import { Link } from "react-router-dom";
import { useShop } from "../Context/shop";
import CartLine from "../components/CartLine";
import OrderSummary from "../components/OrderSummary";

const Cart = () => {
  const { cartLines } = useShop();

  return (
    <div className="shell pt-10 lg:pt-14">
      <title>Cart | Forever</title>
      <h1 className="title">Your cart</h1>
      {cartLines.length === 0 ? (
        <>
          <p className="mt-5 text-lg text-soft">There's nothing here yet.</p>
          <Link to="/collection" viewTransition className="btn-ink mt-6">Browse clothing</Link>
        </>
      ) : (
        <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
          <ul className="border-t border-line">
            {cartLines.map((line) => (
              <CartLine key={line.product._id + line.size} line={line} />
            ))}
          </ul>
          <div className="rounded-2xl bg-mist p-6 lg:sticky lg:top-28">
            <OrderSummary />
            <Link to="/place-order" viewTransition className="btn-ink mt-6 w-full">Check out</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
