import { Link } from "react-router-dom";
import { CATEGORIES, STORE, TYPES, TYPE_LABELS } from "../lib/store";
import Logo from "./Logo";

const LinkList = ({ title, links }) => (
  <div>
    <h3 className="font-semibold">{title}</h3>
    <ul className="mt-3 text-soft">
      {links.map(([label, to]) => (
        <li key={to}>
          <Link to={to} viewTransition className="inline-block py-1.5 hover:text-ink">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Footer = () => (
  <footer className="mt-20 border-t border-line lg:mt-28">
    <div className="shell grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
      <div className="col-span-2 md:col-span-1">
        <Logo />
        <p className="mt-4 max-w-xs text-soft">
          Everyday clothing for women, men and kids.
        </p>
      </div>
      <LinkList
        title="Shop"
        links={[
          ...CATEGORIES.map((c) => [c, `/collection?category=${c}`]),
          ...TYPES.map((t) => [TYPE_LABELS[t], `/collection?type=${t}`]),
        ]}
      />
      <LinkList
        title="Help"
        links={[
          ["Your orders", "/orders"],
          ["Wishlist", "/wishlist"],
          ["About", "/about"],
          ["Contact", "/contact"],
        ]}
      />
      <div className="col-span-2 md:col-span-1">
        <h3 className="font-semibold">Talk to us</h3>
        <address className="mt-3 flex flex-col items-start not-italic text-soft">
          <a className="py-1.5 hover:text-ink" href={`tel:${STORE.phone.replace(/\s/g, "")}`}>
            {STORE.phone}
          </a>
          <a className="py-1.5 hover:text-ink" href={`mailto:${STORE.email}`}>
            {STORE.email}
          </a>
          <span className="py-1.5">{STORE.hours}</span>
        </address>
      </div>
    </div>
    <p className="shell pb-8 text-sm text-soft">
      © {new Date().getFullYear()} {STORE.name}
    </p>
  </footer>
);

export default Footer;
