import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart } from "lucide-react";
import { useShop } from "../Context/shop";
import { productImage } from "../lib/image";
import { DELIVERY_FEE, TYPE_LABELS, formatPrice } from "../lib/store";
import ProductRail from "../components/ProductRail";

const ProductDetails = ({ product }) => {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const [image, setImage] = useState(product.image[0]);
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : "");
  const [needsSize, setNeedsSize] = useState(false);
  const saved = wishlist.includes(product._id);

  const add = () => {
    if (!size) return setNeedsSize(true);
    addToCart(product._id, size);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
      <div className="flex flex-col-reverse gap-3 sm:flex-row lg:justify-end">
        {product.image.length > 1 && (
          <div className="flex gap-2 sm:flex-col">
            {product.image.map((url, i) => (
              <button
                key={url}
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={image === url}
                onClick={() => setImage(url)}
                className="w-16 overflow-hidden rounded-lg border-2 border-transparent transition-colors aria-pressed:border-ink"
              >
                <img src={productImage(url, 160)} alt="" className="aspect-[13/15] w-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <div className="w-full max-w-[34rem] overflow-hidden rounded-2xl bg-mist" style={{ viewTransitionName: "product-photo" }}>
          <img
            key={image}
            src={productImage(image, 1100)}
            alt={product.name}
            width="390"
            height="450"
            fetchPriority="high"
            className="aspect-[13/15] w-full object-cover"
          />
        </div>
      </div>

      <div className="max-w-lg lg:sticky lg:top-28 lg:self-start">
        <h1 className="text-4xl lg:text-5xl">{product.name}</h1>
        <p className="mt-4 text-2xl font-semibold tabular-nums">{formatPrice(product.price)}</p>
        <p className="mt-5 text-lg text-soft">{product.description}</p>

        <fieldset className="mt-8">
          <legend className="font-semibold">Size</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <label key={option} className="cursor-pointer">
                <input
                  type="radio"
                  name="size"
                  value={option}
                  checked={size === option}
                  onChange={() => {
                    setSize(option);
                    setNeedsSize(false);
                  }}
                  className="peer sr-only"
                />
                <span className="grid h-12 min-w-14 place-items-center rounded-lg border border-[#8b8792] px-4 font-semibold transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                  {option}
                </span>
              </label>
            ))}
          </div>
          {needsSize && (
            <p role="alert" className="mt-3 font-medium text-danger">Choose a size to add this to your cart.</p>
          )}
        </fieldset>

        <div className="mt-8 flex gap-3">
          <button type="button" onClick={add} className="btn-ink flex-1">Add to cart</button>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            onClick={() => toggleWishlist(product._id)}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-ink transition active:scale-90"
          >
            <Heart key={saved} size={20} className={saved ? "pop fill-marigold" : ""} />
          </button>
        </div>

        <ul className="mt-8 border-t border-line text-soft">
          {[
            `Delivery is a flat ${formatPrice(DELIVERY_FEE)} per order`,
            "Cash on delivery available",
            "Returns and exchanges within 7 days",
          ].map((text) => (
            <li key={text} className="border-b border-line py-3">{text}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const Product = () => {
  const { productId } = useParams();
  const { products, status } = useShop();
  const product = products.find((item) => item._id === productId);

  if (!product) {
    return status === "loading" ? (
      <div className="shell grid gap-8 pt-10 lg:grid-cols-2 lg:gap-16" aria-label="Loading">
        <div className="skeleton aspect-[13/15] max-w-[34rem]" />
        <div className="skeleton h-12 w-3/4" />
      </div>
    ) : (
      <div className="shell py-24">
        <h1 className="title">This item is no longer available</h1>
        <Link to="/collection" className="btn-ink mt-7">Browse clothing</Link>
      </div>
    );
  }

  // Same type first, then anything else from the same category.
  const related = products
    .filter((p) => p._id !== product._id && p.category === product.category)
    .sort((a, b) => (b.subCategory === product.subCategory) - (a.subCategory === product.subCategory))
    .slice(0, 8);

  return (
    <>
      <title>{`${product.name} | Forever`}</title>
      <div className="shell pt-5 lg:pt-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-soft">
          <Link to={`/collection?category=${product.category}`} viewTransition className="inline-block py-2 hover:text-ink">{product.category}</Link>
          <span className="px-2">/</span>
          <Link to={`/collection?category=${product.category}&type=${product.subCategory}`} viewTransition className="inline-block py-2 hover:text-ink">
            {TYPE_LABELS[product.subCategory] || product.subCategory}
          </Link>
        </nav>
        <ProductDetails key={product._id} product={product} />
      </div>
      <div className="mt-20 lg:mt-28">
        <ProductRail title="Goes well with" products={related} />
      </div>
    </>
  );
};

export default Product;
