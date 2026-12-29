import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page prose">
      <h1>This page doesn’t exist</h1>
      <p className="lead">The link may be old or mistyped.</p>
      <p><Link className="button" href="/">Go to the start page</Link></p>
    </div>
  );
}
