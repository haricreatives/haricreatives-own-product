import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "What the HARICREATIVES website stores in your browser.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Cookie Policy</p>
          <h1>What this site stores in your browser.</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap about-panel">
          <p>
            This site keeps things minimal. It does not use advertising cookies, tracking pixels or
            third-party analytics that profile you across other websites.
          </p>
          <p>
            <strong>Theme preference.</strong> When you switch between the light and dark theme, that
            choice is saved in your browser&apos;s local storage so the site remembers it on your next
            visit. It stays on your device and is not sent to a server.
          </p>
          <p>
            <strong>Clearing it.</strong> You can remove this at any time by clearing your browser&apos;s
            site data for this domain. The site will simply fall back to its default theme.
          </p>
          <p>
            If analytics or other cookies are added later, this page will be updated to describe them
            before they are used.
          </p>
        </div>
      </section>
    </>
  );
}
