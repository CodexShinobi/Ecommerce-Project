const BASE = (import.meta.env.VITE_BACKEND_URL || "").trim().replace(/\/$/, "");

export const api = async (path, { body, token, signal } = {}) => {
  let response;
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { token }),
      },
      body: body && JSON.stringify(body),
      signal,
    });
  } catch {
    throw new Error("We can't reach the store right now. Please try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again."
    );
    error.status = response.status;
    throw error;
  }
  return data;
};
