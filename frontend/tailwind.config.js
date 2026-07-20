/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      colors: {
        // Civic-premium palette: deep indigo/navy base, violet-to-cyan
        // gradient as the "energy" accent, warm gold reserved for
        // ballots/winners/results only.
        ink: {
          950: "#05060F",
          900: "#0A0E27",
          800: "#111633",
          700: "#1A2044",
        },
        surface: {
          light: "#F7F8FC",
          dark: "#0A0E27",
        },
        brand: {
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
        },
        accent: {
          violet: "#8B5CF6",
          cyan: "#22D3EE",
          gold: "#F0B429",
          emerald: "#10B981",
          rose: "#FB7185",
        },
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #22D3EE 100%)",
        "ballot-seal": "radial-gradient(circle at 30% 30%, #F0B429, #C9860E)",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(10, 14, 39, 0.37)",
        glow: "0 0 40px -10px rgba(99, 102, 241, 0.5)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "stamp": "stamp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        stamp: {
          "0%": { transform: "scale(2.5) rotate(-15deg)", opacity: 0 },
          "60%": { transform: "scale(0.9) rotate(3deg)", opacity: 1 },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: 1 },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
