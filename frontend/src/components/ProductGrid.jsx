import ProductCard from "./ProductCard";

const ProductGrid = ({ products, loading, count = 8, eager = 0, reveal = false }) => (
  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
    {loading
      ? Array.from({ length: count }, (_, i) => (
          <div key={i} aria-hidden="true">
            <div className="skeleton aspect-[13/15]" />
            <div className="skeleton mt-3 h-5 w-3/4" />
          </div>
        ))
      : products.map((product, i) => (
          <div key={product._id} className={reveal ? "reveal min-w-0" : "min-w-0"}>
            <ProductCard product={product} eager={i < eager} />
          </div>
        ))}
  </div>
);

export default ProductGrid;
