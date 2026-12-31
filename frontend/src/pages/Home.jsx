import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useShop } from "../Context/shop";
import { editorial } from "../lib/image";
import { STORE, TYPES, TYPE_LABELS } from "../lib/store";
import Newsletter from "../components/Newsletter";
import ProductCard from "../components/ProductCard";
import ProductGrid from "../components/ProductGrid";
import ProductRail from "../components/ProductRail";

const DOORS = [
  { name: "Women", image: "women", position: "50% 8%" },
  { name: "Men", image: "men", position: "50% 20%" },
  { name: "Kids", image: "kids", position: "40% 75%" },
];

const Hero = () => (
  <section className="shell pb-2 pt-7 lg:pt-10">
    <div className="flex flex-col justify-between gap-5 pb-7 lg:flex-row lg:items-end">
      <h1 className="fade-up text-[2.6rem] sm:text-6xl xl:text-7xl">
        Clothes for every <br className="hidden sm:block" />
        body in the house
      </h1>
      <Link to="/collection" viewTransition className="btn-ink self-start lg:mb-2">
        Shop all clothing <ArrowRight size={18} />
      </Link>
    </div>
    <div className="doors">
      {DOORS.map(({ name, image, position }, i) => (
        <Link key={name} to={`/collection?category=${name}`} viewTransition className="door">
          <img
            {...editorial(image)}
            sizes="(min-width: 640px) 60vw, 100vw"
            alt=""
            fetchPriority={i === 0 ? "high" : "auto"}
            style={{ objectPosition: position }}
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-4 pt-20 text-white sm:p-6 sm:pt-28">
            <span className="text-3xl font-bold tracking-tight sm:text-4xl">{name}</span>
            <ArrowUpRight size={28} aria-hidden="true" />
          </span>
        </Link>
      ))}
    </div>
  </section>
);

const Winter = ({ products }) => (
  <section className="shell">
    <div className="grid overflow-hidden rounded-2xl bg-sky lg:grid-cols-2">
      <div className="relative min-h-[24rem] overflow-hidden lg:min-h-[40rem]">
        <img
          {...editorial("winter")}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt="A woman in a long blue wool coat and scarf in front of Milan cathedral"
          loading="lazy"
          className="drift absolute inset-0 h-full w-full object-cover object-[50%_40%]"
        />
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-6 px-5 py-10 sm:px-10 lg:py-14">
        <h2 className="title">Winter layers</h2>
        <p className="max-w-md text-lg">
          Padded jackets, zip fleeces and denim you can wear over everything else.
        </p>
        <Link to="/collection?type=Winterwear" viewTransition className="btn-ink self-start">
          Shop winter layers
        </Link>
        <div className="mt-2 grid max-w-md grid-cols-2 gap-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </div>
  </section>
);

const ShopByType = () => (
  <nav aria-label="Shop by type" className="shell">
    <ul className="border-t border-line">
      {TYPES.map((type) => (
        <li key={type} className="border-b border-line">
          <Link
            to={`/collection?type=${type}`}
            viewTransition
            className="group relative flex items-center justify-between overflow-hidden py-6 sm:py-8"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-marigold transition-transform duration-500 ease-glide group-hover:scale-y-100" />
            <span className="relative text-4xl font-bold tracking-tight transition-transform duration-500 ease-glide group-hover:translate-x-5 sm:text-6xl">
              {TYPE_LABELS[type]}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="relative h-8 w-8 transition-transform duration-500 ease-glide group-hover:-translate-x-5 sm:h-11 sm:w-11"
            />
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

const SERVICE = [
  ["7-day returns and exchanges", "Changed your mind or picked the wrong size? Send it back within 7 days."],
  ["Cash on delivery", "Pay when your order arrives, or pay online with a card or Razorpay."],
  ["People to talk to", `Call or email us ${STORE.hours}.`],
];

const Home = () => {
  const { products, status } = useShop();
  const loading = products.length === 0 && status === "loading";
  const byNewest = [...products].sort((a, b) => b.date - a.date);
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 8);
  const winter = products.filter((p) => p.subCategory === "Winterwear").slice(0, 2);

  return (
    <>
      <title>Forever: clothing for women, men and kids</title>
      <Hero />
      <div className="mt-16 flex flex-col gap-20 lg:mt-24 lg:gap-28">
        <ProductRail title="Just in" products={byNewest.slice(0, 10)} loading={loading} />
        <Winter products={winter} />
        {(loading || bestsellers.length > 0) && (
          <section className="shell">
            <h2 className="title mb-7">Bestsellers</h2>
            <ProductGrid products={bestsellers} loading={loading} reveal />
          </section>
        )}
        <ShopByType />
        <section aria-label="Service" className="shell grid gap-8 md:grid-cols-3">
          {SERVICE.map(([title, text]) => (
            <div key={title}>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-2 max-w-sm text-soft">{text}</p>
            </div>
          ))}
        </section>
        <Newsletter />
      </div>
    </>
  );
};

export default Home;
