import { useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { useShop } from "../Context/shop";
import { searchProducts } from "../lib/search";
import { CATEGORIES, TYPES, TYPE_LABELS } from "../lib/store";
import ProductGrid from "../components/ProductGrid";

const SORTS = {
  featured: ["Featured", null],
  newest: ["Newest", (a, b) => b.date - a.date],
  "price-low": ["Price, low to high", (a, b) => a.price - b.price],
  "price-high": ["Price, high to low", (a, b) => b.price - a.price],
};

const Collection = () => {
  const { products, status } = useShop();
  const [params, setParams] = useSearchParams();

  const category = params.get("category");
  const type = params.get("type");
  const query = params.get("q") || "";
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "featured";

  // Filters live in the URL, so results can be shared and Back works. Reading
  // the address bar keeps two quick changes from overwriting each other.
  const setParam = (key, value) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { preventScrollReset: true });
  };

  let results = query ? searchProducts(products, query) : [...products];
  if (category) results = results.filter((p) => p.category === category);
  if (type) results = results.filter((p) => p.subCategory === type);
  if (SORTS[sort][1]) results.sort(SORTS[sort][1]);

  const loading = products.length === 0 && status === "loading";
  const typeLabel = TYPE_LABELS[type];
  const heading = query
    ? `Results for “${query}”`
    : category && typeLabel
      ? `${category}: ${typeLabel.toLowerCase()}`
      : category || typeLabel || "All clothing";

  const chip = (key, value, label, active) => (
    <button
      key={value}
      type="button"
      className="chip"
      aria-pressed={active === value}
      onClick={() => setParam(key, active === value ? null : value)}
    >
      {label}
    </button>
  );

  return (
    <div className="shell pt-10 lg:pt-14">
      <title>{`${heading} | Forever`}</title>
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="title">{heading}</h1>
        <p aria-live="polite" className="shrink-0 text-soft">
          {!loading && `${results.length} ${results.length === 1 ? "item" : "items"}`}
        </p>
      </div>

      <div className="sticky top-16 z-20 -mx-4 mt-6 flex flex-col gap-3 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:top-[72px] lg:mx-0 lg:flex-row lg:items-center lg:justify-between lg:px-0">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0" role="group" aria-label="Filters">
          {CATEGORIES.map((name) => chip("category", name, name, category))}
          <span className="mx-1 w-px shrink-0 bg-line" />
          {TYPES.map((name) => chip("type", name, TYPE_LABELS[name], type))}
          {query && (
            <button type="button" className="chip gap-1.5" onClick={() => setParam("q", null)}>
              Clear search <X size={15} />
            </button>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-soft">Sort by</span>
          <select
            value={sort}
            onChange={(event) => setParam("sort", event.target.value === "featured" ? null : event.target.value)}
            className="min-h-11 cursor-pointer bg-transparent pr-2 font-semibold"
          >
            {Object.entries(SORTS).map(([value, [label]]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <div key={params.toString()} className="fade-up mt-4">
        {!loading && results.length === 0 ? (
          <div className="py-20">
            <p className="text-xl font-semibold">No clothes match these filters.</p>
            <button type="button" className="btn-line mt-5" onClick={() => setParams({})}>
              Show all clothing
            </button>
          </div>
        ) : (
          <ProductGrid products={results} loading={loading} count={12} eager={4} />
        )}
      </div>
    </div>
  );
};

export default Collection;
