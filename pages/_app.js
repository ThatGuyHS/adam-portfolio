import "../styles/globals.css";
import localFont from "next/font/local";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/next";
import { SWEDISH_PAGES } from "@constants/site";

// Self-hosted Inter, preloaded, with a size-adjusted fallback so text doesn't
// jump when it arrives. The site never sets italic text, so only the roman
// face ships.
const inter = localFont({
  src: "../fonts/Inter-roman-latin.var.woff2",
  variable: "--font-sans",
  weight: "100 900",
  style: "normal",
  display: "swap",
  fallback: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "sans-serif"],
});

// Familjen Grotesk (SIL OFL, fonts/FamiljenGrotesk-OFL.txt) sets the headlines.
const familjen = localFont({
  src: "../fonts/FamiljenGrotesk-latin.var.woff2",
  variable: "--font-display",
  weight: "400 700",
  style: "normal",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

function MyApp({ Component, pageProps }) {
  const { pathname } = useRouter();
  // _document sets lang on the first load; keep it right after client-side
  // navigation between the English and Swedish pages.
  useEffect(() => {
    document.documentElement.lang = SWEDISH_PAGES.includes(pathname) ? "sv" : "en";
  }, [pathname]);

  return (
    <ThemeProvider defaultTheme="system" enableSystem attribute="class">
      <div className={`${inter.variable} ${familjen.variable} font-sans`}>
        <Component {...pageProps} />
      </div>
      <Analytics />
    </ThemeProvider>
  );
}

export default MyApp;
