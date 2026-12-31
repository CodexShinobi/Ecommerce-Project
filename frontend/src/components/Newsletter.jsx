import { useState } from "react";
import { api } from "../lib/api";

const Newsletter = () => {
  const [state, setState] = useState({ status: "idle" });

  const submit = async (event) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setState({ status: "sending" });
    try {
      const { message } = await api("/newsletter", { body: { email } });
      setState({ status: "done", message });
    } catch (error) {
      setState({ status: "error", message: error.message });
    }
  };

  return (
    <section className="shell">
      <div className="reveal grid items-center gap-8 rounded-2xl bg-marigold px-6 py-12 sm:px-12 lg:grid-cols-2 lg:py-16">
        <h2 className="title">New clothes, straight to your inbox</h2>
        {state.status === "done" ? (
          <p role="status" className="fade-up text-xl font-semibold">{state.message}</p>
        ) : (
          <form onSubmit={submit}>
            <label htmlFor="newsletter-email" className="font-medium">Email address</label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input id="newsletter-email" name="email" type="email" autoComplete="email" required className="field" />
              <button type="submit" disabled={state.status === "sending"} className="btn bg-ink text-white hover:bg-white hover:text-ink">
                Subscribe
              </button>
            </div>
            {state.status === "error" && (
              <p role="alert" className="mt-3 font-medium">{state.message}</p>
            )}
          </form>
        )}
      </div>
    </section>
  );
};

export default Newsletter;
