import { Html, Head, Main, NextScript } from "next/document";
import { SWEDISH_PAGES } from "@constants/site";

export default function Document(props) {
  // The two consultant pages are written in Swedish; everything else is English.
  const lang = SWEDISH_PAGES.includes(props.__NEXT_DATA__?.page) ? "sv" : "en";
  return (
    <Html lang={lang} suppressHydrationWarning>
      <Head>
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        {/* Match the page background (--page in globals.css) in the browser chrome. */}
        <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#14181d" media="(prefers-color-scheme: dark)" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
