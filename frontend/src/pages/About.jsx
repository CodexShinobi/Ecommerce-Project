import { Link } from "react-router-dom";
import { editorial } from "../lib/image";

const POINTS = [
  ["One shop for the family", "Women's, men's and kids' clothing in the same place, on the same order, with one delivery fee."],
  ["Clothes you'll reach for", "Tees, shirts, trousers and jackets that are easy to pair with what you already own."],
  ["Simple to send back", "Returns and exchanges are open for 7 days after your order arrives."],
];

const About = () => (
  <>
    <title>About | Forever</title>
    <div className="shell pt-10 lg:pt-14">
      <h1 className="max-w-4xl text-4xl sm:text-6xl">Good everyday clothes shouldn't be hard to find</h1>
      <div className="mt-10 overflow-hidden rounded-2xl">
        <img
          {...editorial("store")}
          sizes="100vw"
          alt="Rails of dark shirts and jackets in a clothing store with pendant lamps"
          className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]"
        />
      </div>
      <p className="mt-12 max-w-2xl text-xl leading-relaxed lg:text-2xl lg:leading-relaxed">
        Forever is an online clothing store for women, men and kids. We keep the
        range focused on comfortable, affordable pieces, and we keep shopping
        simple: clear prices, a flat delivery fee and people who answer.
      </p>
      <div className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        {POINTS.map(([title, text]) => (
          <div key={title}>
            <h2 className="text-2xl">{title}</h2>
            <p className="mt-3 text-soft">{text}</p>
          </div>
        ))}
      </div>
      <Link to="/collection" viewTransition className="btn-ink mt-12">Shop all clothing</Link>
    </div>
  </>
);

export default About;
