import { SARWAGYA } from "./seo/author";
import type { SiteIdentity } from "./seo/types";

export const SITE: SiteIdentity = {
  url: "https://sarwagya.wtf",
  name: "Sarwagya Singh",
  titleDefault: "Sarwagya Singh: engineer, writer and builder",
  titleTemplate: "%s | Sarwagya Singh",
  description:
    "Sarwagya Singh is a full stack engineer in Ludwigsburg, Germany, who connects medical and Bluetooth devices to software, builds developer tools and writes.",
  locale: "en_US",
  person: SARWAGYA,
  twitterHandle: "@0xsarwagya",
  feedPath: "/feed.xml",
};

export const NAVIGATION = [
  { label: "Work", path: "/work" },
  { label: "Open source", path: "/open-source" },
  { label: "Experiments", path: "/experiments" },
  { label: "Writing", path: "/writing" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
] as const;

export const FOOTER_NAVIGATION = [
  { label: "Now", path: "/now" },
  { label: "Archive", path: "/archive" },
  { label: "Research", path: "/research" },
  { label: "Uses", path: "/uses" },
  { label: "Colophon", path: "/colophon" },
  { label: "Developers", path: "/developers" },
  { label: "Links", path: "/me" },
  { label: "Privacy", path: "/privacy" },
] as const;
