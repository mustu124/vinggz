import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Studio", template: "%s | Vinggz Studio" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-obsidian font-sans text-moonlight">{children}</div>;
}
