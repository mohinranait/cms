import Link from "next/link";

export default function StoreNotFound() {
  return (
    <section className="b-section" style={{ padding: "96px 16px", textAlign: "center" }}>
      <div className="b-container" style={{ alignItems: "center", gap: 16 }}>
        <h1 style={{ fontSize: 48 }}>404</h1>
        <p className="muted">This page doesn’t exist.</p>
        <Link href="/" className="w-btn w-btn-solid w-btn-md">
          Back to home
        </Link>
      </div>
    </section>
  );
}
