"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAVIGATION } from "@/lib/site";

function currentMarker(pathname: string, sectionPath: string) {
  if (pathname === sectionPath) return "page";
  return pathname.startsWith(`${sectionPath}/`) ? "true" : undefined;
}

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header night">
      <nav className="site-header__inner frame" aria-label="Main">
        <Link
          href="/"
          className="site-header__name"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          Sarwagya Singh
        </Link>
        <ul className="site-header__links">
          {NAVIGATION.map(({ label, path }) => (
            <li key={path}>
              <Link href={path} aria-current={currentMarker(pathname, path)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
