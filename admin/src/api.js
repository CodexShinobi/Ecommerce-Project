import axios from "axios";

export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount);

const client = axios.create({
  baseURL: `${(import.meta.env.VITE_BACKEND_URL || "").trim().replace(/\/$/, "")}/api`,
});

let onSignedOut = () => {};
export const setSignedOutHandler = (handler) => {
  onSignedOut = handler;
};

// Sends the saved admin token and turns every failure into a readable Error.
export const request = async (method, url, data) => {
  try {
    const response = await client({
      method,
      url,
      data,
      headers: { token: localStorage.getItem("token") || "" },
    });
    if (!response.data.success) throw new Error(response.data.message);
    return response.data;
  } catch (error) {
    if (error.response?.status === 401 && url !== "/user/admin") onSignedOut();
    throw new Error(
      error.response?.data?.message ||
        (error.request ? "The store server can't be reached." : error.message),
      { cause: error }
    );
  }
};
