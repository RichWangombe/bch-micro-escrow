/********
 * Tailwind CSS configuration for the BCH Micro-Escrow frontend.
 */

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bch: {
          green: "#0AC18E",
        },
      },
    },
  },
  plugins: [],
};
