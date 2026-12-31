import { useDeferredValue, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { useShop } from "../Context/shop";
import { searchProducts } from "../lib/search";
import { TYPES, TYPE_LABELS, formatPrice } from "../lib/store";
import { productImage } from "../lib/image";
import Panel from "./Panel";

const SearchPanel = () => {
  const { panel, setPanel, products } = useShop();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const term = useDeferredValue(query.trim());
  const results = term ? searchProducts(products, term) : [];

  const close = () => {
    setPanel(null);
    setQuery("");
  };

  return (
    <Panel open={panel === "search"} onClose={close} label="Search" side="top">
      <div className="shell max-h-dvh overflow-y-auto py-5">
        <form
          role="search"
          className="flex items-center gap-3 border-b-2 border-ink"
          onSubmit={(event) => {
            event.preventDefault();
            if (!query.trim()) return;
            navigate(`/collection?q=${encodeURIComponent(query.trim())}`);
            close();
          }}
        >
          <Search size={24} className="shrink-0" />
          <input
            autoFocus
            type="search"
            aria-label="Search clothing"
            placeholder="Search jackets, tees, denim"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent py-4 text-xl font-medium outline-none placeholder:text-soft sm:text-3xl [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" aria-label="Close search" className="icon-btn" onClick={close}>
            <X size={24} />
          </button>
        </form>

        <div className="py-6" aria-live="polite">
          {!term ? (
            <div className="flex flex-wrap gap-2">
              {TYPES.map((type) => (
                <Link key={type} to={`/collection?type=${type}`} onClick={close} className="chip">
                  {TYPE_LABELS[type]}
                </Link>
              ))}
            </div>
          ) : results.length === 0 ? (
            <p className="text-soft">Nothing matches “{term}”. Try a colour or a type of clothing.</p>
          ) : (
            <>
              <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, 6).map((product) => (
                  <li key={product._id}>
                    <Link to={`/product/${product._id}`} onClick={close} className="fade-up flex items-center gap-4 rounded-xl p-2 hover:bg-mist">
                      <img src={productImage(product.image[0], 160)} alt="" className="h-20 w-[70px] rounded-lg bg-mist object-cover" />
                      <span>
                        <span className="block font-medium">{product.name}</span>
                        <span className="text-soft">{formatPrice(product.price)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {results.length > 6 && (
                <Link to={`/collection?q=${encodeURIComponent(term)}`} onClick={close} className="text-link mt-5 inline-block">
                  See all {results.length} results
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </Panel>
  );
};

export default SearchPanel;
