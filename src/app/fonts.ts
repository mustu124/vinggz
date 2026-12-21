import { Cormorant_Garamond, Montserrat, Pinyon_Script } from "next/font/google";

/** Brand script: wordmark and short display accents only. The only preloaded font (hero wordmark). */
export const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
  display: "swap",
});

/** Display and body serif. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

/** Labels and UI. */
export const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-montserrat",
  display: "swap",
  preload: false,
});
