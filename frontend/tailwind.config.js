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
        sky: "#bfe3ea",
        danger: "#b3261e",
        good: "#1c6b45",
      },
      fontFamily: {
        sans: ['"Archivo Variable"', "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        glide: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
