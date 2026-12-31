import { useState } from "react";
import { Link, useViewTransitionState } from "react-router-dom";
import { Heart, Plus, X } from "lucide-react";
import { useShop } from "../Context/shop";
import { formatPrice } from "../lib/store";
import { productImage } from "../lib/image";

const ProductCard = ({ product, eager = false }) => {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const [picked, setPicked] = useState(false);
  const [choosing, setChoosing] = useState(false);

  const to = `/product/${product._id}`;
  const isTravelling = useViewTransitionState(to) && picked;
  const saved = wishlist.includes(product._id);
  const [front, back] = product.image;

  return (
    <article className="group relative">
      <div className="relative overflow-hidden rounded-xl bg-mist">
        <Link to={to} viewTransition onClick={() => setPicked(true)} tabIndex={-1} aria-hidden="true">
          <img
            src={productImage(front, 600)}
            alt=""
            width="390"
            height="450"
            loading={eager ? "eager" : "lazy"}
            style={isTravelling ? { viewTransitionName: "product-photo" } : undefined}
            className="aspect-[13/15] w-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.04]"
          />
          {back && (
            <img
              src={productImage(back, 600)}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        <button
          type="button"
          aria-pressed={saved}
          aria-label={`${saved ? "Remove" : "Save"} ${product.name} ${saved ? "from" : "to"} wishlist`}
          onClick={() => toggleWishlist(product._id)}
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white transition active:scale-90"
        >
          <Heart key={saved} size={19} className={saved ? "pop fill-marigold" : ""} />
        </button>

        {choosing ? (
          <div className="fade-up absolute inset-x-2 bottom-2 rounded-xl bg-white p-2">
            <div className="flex items-center justify-between pl-1.5 text-sm font-medium">
              Choose a size
              <button type="button" aria-label="Close sizes" className="grid h-8 w-8 place-items-center" onClick={() => setChoosing(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-label={`Add size ${size} to cart`}
                  onClick={() => {
                    addToCart(product._id, size);
                    setChoosing(false);
                  }}
                  className="h-10 min-w-8 flex-1 rounded-lg bg-mist px-1 text-sm font-semibold transition-colors hover:bg-marigold"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            aria-label={`Quick add ${product.name}`}
            onClick={() => setChoosing(true)}
            className="absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition duration-300 ease-glide hover:rotate-90 hover:bg-marigold hover:text-ink"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      <h3 className="mt-3 truncate font-medium">
        <Link to={to} viewTransition onClick={() => setPicked(true)}>
          {product.name}
        </Link>
      </h3>
      <p className="mt-0.5 tabular-nums text-soft">{formatPrice(product.price)}</p>
    </article>
  );
};

export default ProductCard;
