import { Mail, MapPin, Phone } from "lucide-react";
import { editorial } from "../lib/image";
import { STORE } from "../lib/store";

const Contact = () => (
  <div className="shell grid gap-10 pt-10 lg:grid-cols-2 lg:gap-16 lg:pt-14">
    <title>Contact | Forever</title>
    <div className="self-center">
      <h1 className="text-4xl sm:text-6xl">Talk to us</h1>
      <p className="mt-5 max-w-md text-lg text-soft">
        Questions about sizing, an order or a return? We answer {STORE.hours}.
      </p>
      <address className="mt-10 border-t border-line text-lg not-italic">
        <a href={`mailto:${STORE.email}`} className="flex items-center gap-4 border-b border-line py-5 font-medium transition-colors hover:bg-mist">
          <Mail aria-hidden="true" /> {STORE.email}
        </a>
        <a href={`tel:${STORE.phone.replace(/\s/g, "")}`} className="flex items-center gap-4 border-b border-line py-5 font-medium transition-colors hover:bg-mist">
          <Phone aria-hidden="true" /> {STORE.phone}
        </a>
        <p className="flex items-start gap-4 border-b border-line py-5">
          <MapPin aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{STORE.address.map((line) => <span key={line} className="block">{line}</span>)}</span>
        </p>
      </address>
    </div>
    <img
      {...editorial("knitwear")}
      sizes="(min-width: 1024px) 50vw, 100vw"
      alt="Cream and brown knitwear on a wooden rail beside dried pampas grass"
      className="aspect-square w-full rounded-2xl object-cover"
    />
  </div>
);

export default Contact;
