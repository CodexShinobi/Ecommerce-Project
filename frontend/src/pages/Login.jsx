import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useShop } from "../Context/shop";
import { api } from "../lib/api";
import { editorial } from "../lib/image";
import Field from "../components/Field";

const Login = () => {
  const { token, signIn } = useShop();
  const [params] = useSearchParams();
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Only same-site paths are accepted as a destination.
  const next = params.get("next") || "/";
  const destination = /^\/(?![/\\])/.test(next) ? next : "/";
  if (token) return <Navigate to={destination} replace />;

  const submit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const data = await api(isNew ? "/user/register" : "/user/login", { body });
      await signIn(data.token);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };

  return (
    <div className="shell grid gap-10 pt-6 lg:grid-cols-2 lg:gap-16">
      <title>{`${isNew ? "Create account" : "Log in"} | Forever`}</title>
      <img
        {...editorial("knitwear")}
        sizes="50vw"
        alt=""
        className="hidden h-[42rem] w-full rounded-2xl object-cover lg:block"
      />
      <div className="w-full max-w-md self-center py-8">
        <h1 className="title">{isNew ? "Create your account" : "Log in"}</h1>
        {destination === "/place-order" && (
          <p className="mt-4 text-soft">One step before checkout. Your cart comes with you.</p>
        )}
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          {isNew && <Field label="Full name" name="name" autoComplete="name" />}
          <Field label="Email address" name="email" type="email" autoComplete="email" />
          <Field
            key={isNew}
            label="Password"
            name="password"
            type="password"
            minLength={isNew ? 8 : undefined}
            hint={isNew ? "At least 8 characters" : undefined}
            autoComplete={isNew ? "new-password" : "current-password"}
          />
          {error && <p role="alert" className="font-medium text-danger">{error}</p>}
          <button type="submit" disabled={busy} className="btn-ink">
            {isNew ? "Create account" : "Log in"}
          </button>
        </form>
        <p className="mt-6 text-soft">
          {isNew ? "Already have an account?" : "New to Forever?"}{" "}
          <button
            type="button"
            className="text-link py-2 text-ink"
            onClick={() => {
              setIsNew(!isNew);
              setError("");
            }}
          >
            {isNew ? "Log in" : "Create an account"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
