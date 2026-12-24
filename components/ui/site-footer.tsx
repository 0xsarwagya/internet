import Link from "next/link";

import { PROFILES } from "@/content/links";
import { FOOTER_NAVIGATION, SITE } from "@/lib/site";

import { ThemeSwitch } from "./theme-switch";

const MACHINE_FORMATS = [
  { label: "llms.txt", url: "/llms.txt" },
  { label: "Content API", url: "/api/content" },
  { label: "RSS", url: "/feed.xml" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer frame">
      <p>
        Everything here is temporary. Including this website.{" "}
        <a className="text-link" href={`mailto:${SITE.person.email}`}>
          {SITE.person.email}
        </a>
      </p>
      <nav aria-label="More pages">
        <ul className="site-footer__links">
          {FOOTER_NAVIGATION.map(({ label, path }) => (
            <li key={path}>
              <Link href={path} className="footer-link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Profiles and formats">
        <ul className="site-footer__links">
          {PROFILES.map(({ label, url }) => (
            <li key={url}>
              <a href={url} rel="me" className="footer-link">
                {label}
              </a>
            </li>
          ))}
          {MACHINE_FORMATS.map(({ label, url }) => (
            <li key={url}>
              <a href={url} className="footer-link">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="site-footer__end">
        <span lang="hi" className="site-footer__name">
          सर्वज्ञ
        </span>
        <ThemeSwitch />
      </div>
    </footer>
  );
}
