import { useState } from "react";
import { request } from "../api";
import { assets } from "../assets/assets";

const Login = ({ onSignIn }) => {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const { token } = await request("post", "/user/admin", body);
      onSignIn(token);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="card flex w-full max-w-sm flex-col gap-5 p-8">
        <img src={assets.logo} alt="Forever" className="w-28" />
        <h1>Store admin</h1>
        <label className="font-medium">
          Email address
          <input className="field mt-1.5" type="email" name="email" autoComplete="username" required />
        </label>
        <label className="font-medium">
          Password
          <input className="field mt-1.5" type="password" name="password" autoComplete="current-password" required />
        </label>
        {error && <p role="alert" className="font-medium text-danger">{error}</p>}
        <button type="submit" className="btn" disabled={busy}>Log in</button>
      </form>
    </div>
  );
};

export default Login;
