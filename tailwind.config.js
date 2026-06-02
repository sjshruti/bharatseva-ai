/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: {
          50:  "#fff8f0",
          100: "#ffedcc",
          200: "#ffd999",
          300: "#ffbf4d",
          400: "#ffa500",
          500: "#e6940a",
          600: "#cc7a00",
          700: "#a36200",
          800: "#7a4900",
          900: "#523100",
        },
        bharat: {
          navy:   "#0a1628",
          dark:   "#0d1f3c",
          mid:    "#142850",
          accent: "#1e3a6e",
          green:  "#138808",
          saffron:"#FF9933",
          white:  "#f5f5f0",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body:    ["var(--font-body)", "sans-serif"],
        hindi:   ["var(--font-hindi)", "sans-serif"],
      },
      backgroundImage: {
        "chakra-pattern": "url('/chakra-pattern.svg')",
        "grain": "url('/grain.png')",
      },
      animation: {
        "fade-up":      "fadeUp 0.6s ease forwards",
        "pulse-slow":   "pulse 3s ease-in-out infinite",
        "spin-slow":    "spin 20s linear infinite",
        "shimmer":      "shimmer 2s linear infinite",
        "slide-in":     "slideIn 0.4s ease forwards",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        slideIn: {
          "0%":   { opacity: 0, transform: "translateX(-10px)" },
          "100%": { opacity: 1, transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};
