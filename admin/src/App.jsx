import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { setSignedOutHandler } from "./api";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import Add from "./pages/Add";
import List from "./pages/List";
import Orders from "./pages/Orders";

const App = () => {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  const signIn = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };
  const signOut = () => {
    localStorage.removeItem("token");
    setToken("");
  };

  useEffect(() => {
    setSignedOutHandler(() => {
      localStorage.removeItem("token");
      setToken("");
    });
  }, []);

  return (
    <>
      <ToastContainer position="bottom-center" autoClose={3000} hideProgressBar />
      {!token ? (
        <Login onSignIn={signIn} />
      ) : (
        <>
          <Navbar onSignOut={signOut} />
          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <Routes>
              <Route path="/orders" element={<Orders />} />
              <Route path="/list" element={<List />} />
              <Route path="/add" element={<Add />} />
              <Route path="*" element={<Navigate to="/orders" replace />} />
            </Routes>
          </main>
        </>
      )}
    </>
  );
};

export default App;
