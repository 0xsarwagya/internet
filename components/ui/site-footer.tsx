import Link from "next/link";

import { FOOTER_NAVIGATION, SITE } from "@/lib/site";

const PROFILES = [
  { label: "GitHub", url: "https://github.com/0xsarwagya" },
  { label: "npm", url: "https://www.npmjs.com/~0xsarwagya" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/0xsarwagya" },
  { label: "X", url: "https://twitter.com/0xsarwagya" },
  { label: "Hacker News", url: "https://news.ycombinator.com/user?id=0xsarwagya" },
  { label: "Instagram", url: "https://instagram.com/0xsarwagya" },
];

const MACHINE_FORMATS = [
  { label: "llms.txt", path: "/llms.txt" },
  { label: "Content API", path: "/api/content" },
  { label: "RSS", path: "/feed.xml" },
];

const LINK_CLASS = "inline-flex min-h-11 items-center md:min-h-8";

export function SiteFooter() {
  return (
    <footer className="site-footer night border-t border-line">
      <div className="site-footer__inner frame">
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="max-w-[22rem]">Everything here is temporary. Including this website.</p>
            <a className="text-link mt-3 inline-block" href={`mailto:${SITE.person.email}`}>
              {SITE.person.email}
            </a>
          </div>
          <nav aria-label="More pages" className="lg:col-span-3">
            <ul className="columns-2">
              {FOOTER_NAVIGATION.map(({ label, path }) => (
                <li key={path}>
                  <Link href={path} className={LINK_CLASS}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Profiles" className="lg:col-span-2">
            <ul>
              {PROFILES.map(({ label, url }) => (
                <li key={url}>
                  <a href={url} rel="me" className={LINK_CLASS}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Machine formats" className="lg:col-span-2">
            <ul>
              {MACHINE_FORMATS.map(({ label, path }) => (
                <li key={path}>
                  <a href={path} className={LINK_CLASS}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p lang="hi" className="site-footer__name">
          सर्वज्ञ
        </p>
      </div>
    </footer>
  );
}
