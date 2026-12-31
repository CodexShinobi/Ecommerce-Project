import { NavLink } from "react-router-dom";
import { assets } from "../assets/assets";

const LINKS = [
  ["Orders", "/orders"],
  ["Products", "/list"],
  ["Add product", "/add"],
];

const Navbar = ({ onSignOut }) => (
  <header className="sticky top-0 z-10 border-b border-line bg-white">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-4 sm:px-6">
      <img className="w-24 py-3" src={assets.logo} alt="Forever admin" />
      <nav className="order-3 -mx-1 flex w-full gap-1 sm:order-none sm:w-auto">
        {LINKS.map(([label, to]) => (
          <NavLink
            key={to}
            to={to}
            className="border-b-[3px] border-transparent px-3 py-4 font-medium text-soft hover:text-ink aria-[current=page]:border-marigold aria-[current=page]:text-ink"
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <button type="button" onClick={onSignOut} className="ml-auto py-3 font-medium hover:underline">
        Log out
      </button>
    </div>
  </header>
);

export default Navbar;
