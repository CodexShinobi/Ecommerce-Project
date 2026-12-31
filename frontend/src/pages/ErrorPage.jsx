import { useRouteError } from "react-router-dom";

// Plain links on purpose: a full reload also recovers from a failed download
// after a new version of the site has been released.
const ErrorPage = () => {
  const error = useRouteError();
  return (
    <div className="shell py-28">
      <title>Page not found | Forever</title>
      <h1 className="title">{error ? "Something went wrong" : "We can't find that page"}</h1>
      <p className="mt-4 text-lg text-soft">
        {error ? "Reloading usually fixes it." : "The link may be old, or the address mistyped."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {error && (
          <button type="button" className="btn-ink" onClick={() => window.location.reload()}>Reload</button>
        )}
        <a href="/collection" className="btn-line">Browse clothing</a>
      </div>
    </div>
  );
};

export default ErrorPage;
