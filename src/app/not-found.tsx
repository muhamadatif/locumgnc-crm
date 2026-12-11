import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        display: "grid",
        minHeight: "100vh",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div className="card" style={{ maxWidth: 440, width: "100%" }}>
        <div className="card-body" style={{ padding: 32, textAlign: "center" }}>
          <span className="eyebrow" style={{ justifyContent: "center" }}>
            Error 404
          </span>
          <h1 className="page-title" style={{ fontSize: 30 }}>
            Page not found
          </h1>
          <p className="muted" style={{ margin: "10px 0 22px", fontSize: 13 }}>
            The page you were looking for does not exist, or the record has been deleted.
          </p>
          <Link href="/" className="btn btn-primary">
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
