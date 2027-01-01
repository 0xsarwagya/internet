import "./globals.css";

import { SiteFooter } from "@/components/ui/site-footer";
import { SiteHeader } from "@/components/ui/site-header";
import { FONT_VARIABLES } from "@/lib/fonts";
import { createSiteMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import { APPLY_CHOSEN_THEME } from "@/lib/theme";

export const metadata = createSiteMetadata(SITE);

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPLY_CHOSEN_THEME }} />
        <script
          defer
          src="https://umami-production-2452a0be.up.railway.app/script.js"
          data-website-id="653e877f-06b3-4d8d-8846-a2f56640629a"
        />
        <script
          defer
          src="https://umami-production-2452a0be.up.railway.app/recorder.js"
          data-website-id="653e877f-06b3-4d8d-8846-a2f56640629a"
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
