import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/Providers";
import { introBootScript } from "@/components/layout/IntroLoader";
import { getSiteUrl } from "@/lib/env";
import { cormorant, montserrat, pinyon } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Vinggz | Mixed Media Artist",
    template: "%s | Vinggz",
  },
  description:
    "Vinggz is a mixed-media artist. Original works built in layers of shadow and light. Enquire about a piece on WhatsApp.",
  applicationName: "Vinggz",
  openGraph: {
    type: "website",
    siteName: "Vinggz",
    title: "Vinggz | Mixed Media Artist",
    description: "Original mixed-media works built in layers of shadow and light.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#050506",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${pinyon.variable} ${cormorant.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      <body className="grain min-h-screen bg-obsidian font-serif text-moonlight antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
