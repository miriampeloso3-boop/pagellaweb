import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PagellaWeb · La pagella del tuo sito",
  description: "42 controlli sul sito di un'attività: voto da 0 a 100, difetti e cosa sistemare, in un report chiaro da mandare al cliente.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700;9..144,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
