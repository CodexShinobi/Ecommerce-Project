import { Link, useLocation, useNavigate } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useShop } from "../Context/shop";
import { CATEGORIES } from "../lib/store";
import Logo from "./Logo";
import Panel from "./Panel";

const LINKS = [
  ...CATEGORIES.map((name) => ({
    name,
    to: `/collection?category=${name}`,
  })),
  { name: "All clothing", to: "/collection" },
  { name: "About", to: "/about" },
  { name: "Contact", to: "/contact" },
];

const Count = ({ value }) =>
  value > 0 && (
    <span
      key={value}
      className="pop absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-marigold px-1 text-xs font-bold tabular-nums"
    >
      {value}
    </span>
  );

const AccountMenu = () => {
  const { token, signOut } = useShop();
  const navigate = useNavigate();

  if (!token) {
    return (
      <Link to="/login" viewTransition aria-label="Log in" className="icon-btn">
        <User size={21} />
      </Link>
    );
  }

  const itemClass =
    "block w-full rounded-lg px-3 py-2.5 text-left hover:bg-mist";
  return (
    <div className="group relative">
      <button type="button" aria-label="Your account" aria-haspopup="true" className="icon-btn">
        <User size={21} />
      </button>
      <div className="invisible absolute right-0 top-full w-44 translate-y-1 rounded-xl border border-line bg-white p-1.5 opacity-0 shadow-lg transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <Link to="/orders" viewTransition className={itemClass}>
          Your orders
        </Link>
        <button
          type="button"
          className={itemClass}
          onClick={() => {
            signOut();
            navigate("/");
          }}
        >
          Log out
        </button>
      </div>
    </div>
  );
};

const Header = () => {
  const { cartCount, wishlist, panel, setPanel } = useShop();
  const { pathname, search } = useLocation();
  const isCurrent = (to) => {
    const category = new URLSearchParams(search).get("category");
    return pathname === "/collection" && !category
      ? to === "/collection"
      : pathname + (category ? `?category=${category}` : "") === to;
  };
  const close = () => setPanel(null);

  return (
    <header className="site-header sticky top-0 z-30 border-b border-line bg-white">
      <div className="shell flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {LINKS.map(({ name, to }) => (
            <Link
              key={name}
              to={to}
              viewTransition
              aria-current={isCurrent(to) ? "page" : undefined}
              className="relative py-2 text-[15px] font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-marigold after:transition-transform after:duration-300 after:ease-glide hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
            >
              {name}
            </Link>
          ))}
        </nav>

        <div className="-mr-2 flex items-center">
          <button type="button" aria-label="Search" className="icon-btn" onClick={() => setPanel("search")}>
            <Search size={21} />
          </button>
          <AccountMenu />
          <Link
            to="/wishlist"
            viewTransition
            aria-label={`Wishlist, ${wishlist.length} items`}
            className="icon-btn hidden sm:grid"
          >
            <Heart size={21} />
            <Count value={wishlist.length} />
          </Link>
          <button
            type="button"
            aria-label={`Cart, ${cartCount} items`}
            className="icon-btn"
            onClick={() => setPanel("cart")}
          >
            <ShoppingBag size={21} />
            <Count value={cartCount} />
          </button>
          <button type="button" aria-label="Menu" className="icon-btn lg:hidden" onClick={() => setPanel("menu")}>
            <Menu size={22} />
          </button>
        </div>
      </div>

      <Panel open={panel === "menu"} onClose={close} label="Menu">
        <div className="flex h-full flex-col p-5">
          <button type="button" aria-label="Close menu" className="icon-btn self-end" onClick={close}>
            <X size={22} />
          </button>
          <nav aria-label="Mobile" className="mt-4 flex flex-col">
            {[...LINKS, { name: "Wishlist", to: "/wishlist" }].map(({ name, to }) => (
              <Link
                key={name}
                to={to}
                onClick={close}
                className="border-b border-line py-4 text-2xl font-bold"
              >
                {name}
              </Link>
            ))}
          </nav>
        </div>
      </Panel>
    </header>
  );
};

export default Header;
