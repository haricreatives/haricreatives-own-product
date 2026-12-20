import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-hero">
      <div className="wrap">
        <p className="eyebrow">Not found</p>
        <h1>This page is not on the site.</h1>
        <p>The link may be outdated. Return home or browse the website experiences.</p>
        <p style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
          <Link className="btn btn-primary" href="/">
            Home
          </Link>
          <Link className="btn btn-ghost" href="/experiences">
            Experiences
          </Link>
        </p>
      </div>
    </section>
  );
}
