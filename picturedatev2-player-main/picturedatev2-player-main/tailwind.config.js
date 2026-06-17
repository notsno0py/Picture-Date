/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        fade: "fade 200ms ease-in-out",
        skeleton: "skeletonload 0.8s linear infinite alternate",
        spinslow: "spin 3s linear infinite",
      },

      keyframes: {
        fade: {
          "0%": { opacity: 0 },
          "20%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        skeletonload: {
          "0%": { opacity: "1" },
          "100%": { opacity: "0.7" },
        },
      },
    },
  },
  plugins: [],
};
