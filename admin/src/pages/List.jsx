import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { formatPrice, request } from "../api";

const List = () => {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    request("get", "/product/list")
      .then((data) => setProducts(data.products))
      .catch((failure) => setError(failure.message));
  }, []);

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This can't be undone.`)) return;
    try {
      await request("post", "/product/remove", { id: product._id });
      setProducts((current) => current.filter((p) => p._id !== product._id));
      toast.success("Product deleted");
    } catch (failure) {
      toast.error(failure.message);
    }
  };

  if (error) return <p role="alert">{error}</p>;
  if (!products) return <p role="status">Loading products…</p>;

  const shown = products.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1>Products ({products.length})</h1>
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search by name"
          className="field sm:w-72"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {products.length === 0 ? (
        <Link to="/add" className="btn">Add your first product</Link>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left">
            <thead className="border-b border-line text-sm text-soft">
              <tr>
                {["Product", "Category", "Sizes", "Price", ""].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-medium">{heading || <span className="sr-only">Actions</span>}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((product) => (
                <tr key={product._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-4 font-medium">
                      <img src={product.image[0]} alt="" loading="lazy" className="h-16 w-14 rounded-md bg-mist object-cover" />
                      {product.name}
                    </span>
                  </td>
                  <td className="px-4 py-3">{product.category}, {product.subCategory.toLowerCase()}</td>
                  <td className="px-4 py-3">{product.sizes.join(", ")}</td>
                  <td className="px-4 py-3 tabular-nums">{formatPrice(product.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" aria-label={`Delete ${product.name}`} onClick={() => remove(product)} className="py-2 font-medium text-danger hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="p-6 text-soft">No products match “{query}”.</p>}
        </div>
      )}
    </>
  );
};

export default List;
