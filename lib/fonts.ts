import { Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

const generalSans = localFont({
  src: "../assets/fonts/general-sans-variable.woff2",
  weight: "200 700",
  variable: "--font-general-sans",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  preload: false,
});

/** Only the glyphs of the footer's सर्वज्ञ. */
const notoSansDevanagari = localFont({
  src: "../assets/noto-sans-devanagari-wordmark.woff2",
  weight: "500",
  variable: "--font-devanagari",
  preload: false,
});

export const FONT_VARIABLES = [generalSans, inter, jetBrainsMono, notoSansDevanagari]
  .map((font) => font.variable)
  .join(" ");
