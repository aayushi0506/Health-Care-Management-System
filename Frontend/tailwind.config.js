/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10302F",
        canvas: "#F5F7F6",
        brand: { DEFAULT: "#0E7C7B", dark: "#0A5F5E", soft: "#E3F2F1" },
        alert: "#C8412B",
      },
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
