// localStorage can be full, blocked or hold old data, so failures are ignored.
export const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(`forever:${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const save = (key, value) => {
  try {
    localStorage.setItem(`forever:${key}`, JSON.stringify(value));
  } catch {
    // The feature still works for this visit.
  }
};
