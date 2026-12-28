const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

// Colours are CSS variables (styles/globals.css), so one class covers both
// themes and pages don't need dark: variants for them.
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./constants/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        page: token("page"),
        sunk: token("sunk"),
        card: token("card"),
        line: token("line"),
        ink: token("ink"),
        body: token("body"),
        muted: token("muted"),
        // The four marker pens: web, testing, esports, Discord bots.
        marker: {
          web: token("marker-web"),
          test: token("marker-test"),
          esports: token("marker-esports"),
          discord: token("marker-discord"),
          ink: token("marker-ink"),
        },
        wash: {
          web: token("wash-web"),
          test: token("wash-test"),
          esports: token("wash-esports"),
          discord: token("wash-discord"),
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
      },
      fontSize: {
        hero: ["clamp(3rem, 8.4vw, 6.75rem)", { lineHeight: "1.04", letterSpacing: "-0.03em" }],
        display: ["clamp(2.75rem, 7vw, 5.25rem)", { lineHeight: "1.02", letterSpacing: "-0.03em" }],
        title: ["clamp(2rem, 4.2vw, 3.25rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        heading: ["1.625rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        lead: ["clamp(1.125rem, 1.5vw, 1.3125rem)", { lineHeight: "1.6" }],
      },
      // Steps the default scale lacks; the 3D village's panels use them.
      opacity: {
        15: "0.15",
        85: "0.85",
        97: "0.97",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        0: "0ms",
        2000: "2000ms",
        4000: "4000ms",
      },
    },
  },
  plugins: [],
};
