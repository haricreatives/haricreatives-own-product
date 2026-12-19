import Link from "next/link";

export default function NotFound() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Missing page</p>
        <h1 className="display">This path is not part of the concept.</h1>
        <Link className="btn btn-dark" href="/">
          Return home
        </Link>
      </header>
    </article>
  );
}
