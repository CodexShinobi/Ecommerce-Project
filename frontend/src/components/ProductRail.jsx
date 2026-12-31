import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ProductCard from "./ProductCard";

const ProductRail = ({ title, products, loading }) => {
  const rail = useRef(null);
  const scroll = (direction) =>
    rail.current.scrollBy({
      left: direction * rail.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  if (!loading && products.length === 0) return null;

  return (
    <section>
      <div className="shell flex items-end justify-between gap-4">
        <h2 className="title">{title}</h2>
        <div className="hidden gap-2 sm:flex">
          <button type="button" aria-label="Scroll back" className="icon-btn border border-line" onClick={() => scroll(-1)}>
            <ArrowLeft size={20} />
          </button>
          <button type="button" aria-label="Scroll forward" className="icon-btn border border-line" onClick={() => scroll(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      <div className="shell mt-7">
        <div ref={rail} className="rail">
          {loading
            ? Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="skeleton aspect-[13/15] w-[62vw] shrink-0 sm:w-64 lg:w-72" />
              ))
            : products.map((product) => (
                <div key={product._id} className="w-[62vw] shrink-0 snap-start sm:w-64 lg:w-72">
                  <ProductCard product={product} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default ProductRail;
