/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Luxury dark editorial palette — Connections Tree
        ct: {
          bg: "#09090E",
          surface: "#111219",
          elevated: "#191B26",
          border: "#1E2130",
          gold: "#C9A84C",
          "gold-light": "#E5C97A",
          "gold-muted": "#7A6430",
          blue: "#4F7FFA",
          "blue-dim": "#1D3570",
          green: "#22C55E",
          "green-dim": "#14532D",
          red: "#EF4444",
          "red-dim": "#7F1D1D",
          amber: "#F59E0B",
          "amber-dim": "#78350F",
          text: "#E8E6E1",
          "text-muted": "#6B7380",
          "text-dim": "#3A3D4A",
        },
      },
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #C9A84C 0%, #E5C97A 50%, #C9A84C 100%)",
        "surface-gradient": "linear-gradient(180deg, #111219 0%, #09090E 100%)",
        "card-shimmer": "linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.05) 50%, transparent 100%)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "slide-right": "slideRight 0.3s ease-out",
        "pulse-gold": "pulseGold 2s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { transform: "translateY(16px)", opacity: "0" }, "100%": { transform: "translateY(0)", opacity: "1" } },
        slideRight: { "0%": { transform: "translateX(-12px)", opacity: "0" }, "100%": { transform: "translateX(0)", opacity: "1" } },
        pulseGold: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.5" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      boxShadow: {
        "gold": "0 0 24px rgba(201,168,76,0.15), 0 0 48px rgba(201,168,76,0.05)",
        "card": "0 1px 3px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.3)",
        "elevated": "0 8px 32px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3)",
      },
    },
  },
  plugins: [],
};
