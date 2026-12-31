/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17151a",
        soft: "#625e69",
        line: "#dfdde3",
        mist: "#f3f2f5",
        marigold: "#ffc22e",
        danger: "#b3261e",
        good: "#1c6b45",
      },
    },
  },
  plugins: [],
};
