import { Link } from "react-router-dom";
import { useShop } from "../Context/shop";
import ProductGrid from "../components/ProductGrid";

const Wishlist = () => {
  const { products, wishlist, status } = useShop();
  const saved = wishlist
    .map((id) => products.find((product) => product._id === id))
    .filter(Boolean);
  const loading = products.length === 0 && status === "loading";

  return (
    <div className="shell pt-10 lg:pt-14">
      <title>Wishlist | Forever</title>
      <h1 className="title mb-8">Wishlist</h1>
      {!loading && saved.length === 0 ? (
        <>
          <p className="max-w-md text-lg text-soft">Tap the heart on anything you like and it will be kept here.</p>
          <Link to="/collection" viewTransition className="btn-ink mt-6">Browse clothing</Link>
        </>
      ) : (
        <ProductGrid products={saved} loading={loading} count={4} />
      )}
    </div>
  );
};

export default Wishlist;
