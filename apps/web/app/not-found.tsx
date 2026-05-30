import Link from "next/link";
import { Shield, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--color-void)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
      <div style={{ width: 64, height: 64, background: "rgba(124,92,252,0.1)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, border: "1px solid rgba(124,92,252,0.2)" }}>
        <Shield size={28} color="var(--color-accent)" />
      </div>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--color-accent)", letterSpacing: "0.1em", marginBottom: 12 }}>404</div>
      <h1 style={{ fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 12 }}>Page not found</h1>
      <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 36, maxWidth: 380 }}>
        The page you&apos;re looking for doesn&apos;t exist. If you have a receipt ID, try verifying it directly.
      </p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/" className="btn-primary">
          Back to Home <ArrowRight size={16} />
        </Link>
        <Link href="/verify" className="btn-secondary">
          Verify a Receipt
        </Link>
      </div>
    </div>
  );
}
