"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { use } from "react";
import { ArrowLeft, Shield, CheckCircle, ExternalLink, Copy, Loader2, XCircle } from "lucide-react";
import { getAdapter } from "@/lib/portaldotAdapter";
import { OriginReceipt, RECEIPT_TYPE_LABELS, RECEIPT_TYPE_COLORS } from "@/lib/types";

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [receipt, setReceipt] = useState<OriginReceipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getAdapter().getReceipt(id).then((r) => {
      setReceipt(r);
      setLoading(false);
    });
  }, [id]);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-void)" }}>
      <nav style={{ borderBottom: "1px solid var(--color-border)", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
          <ArrowLeft size={16} /> OriginPort AI
        </Link>
        <span style={{ color: "var(--color-border)" }}>·</span>
        <span style={{ fontSize: "0.875rem", color: "var(--color-text-primary)", fontWeight: 500 }}>Public Receipt</span>
      </nav>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "48px 24px" }}>
        {loading && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <Loader2 size={32} color="var(--color-accent)" style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
            <div style={{ color: "var(--color-text-secondary)" }}>Loading receipt from Portaldot…</div>
          </div>
        )}

        {!loading && !receipt && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <XCircle size={48} color="#f87171" style={{ marginBottom: 16 }} />
            <div style={{ fontWeight: 600, fontSize: "1.25rem", marginBottom: 8 }}>Receipt not found</div>
            <div style={{ color: "var(--color-text-secondary)", marginBottom: 24 }}>
              No receipt with ID <span className="mono">#{id}</span> was found on Portaldot.
            </div>
            <Link href="/verify" className="btn-primary">Verify a File</Link>
          </div>
        )}

        {receipt && (
          <div className="step-enter">
            {/* Header */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 32 }}>
              <div style={{ width: 56, height: 56, background: "rgba(16,185,129,0.1)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Shield size={28} color="var(--color-success)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                  <span className={`badge ${RECEIPT_TYPE_COLORS[receipt.receiptType]}`} style={{ border: "none", background: "rgba(124,92,252,0.12)", color: "#a78bfa" }}>
                    {RECEIPT_TYPE_LABELS[receipt.receiptType]}
                  </span>
                  <span className={`badge ${receipt.status === "mock" ? "badge-mock" : "badge-verified"}`}>
                    <span className={`status-dot ${receipt.status}`} style={{ marginRight: 4 }} />
                    {receipt.status === "mock" ? "Demo Receipt" : "Confirmed"}
                  </span>
                  {receipt.aiAssisted && <span className="badge badge-ai">AI Workflow</span>}
                  {receipt.humanReviewed && <span className="badge badge-human">Human Reviewed</span>}
                </div>
                <h1 style={{ fontSize: "1.625rem", fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 4px" }}>
                  {receipt.title}
                </h1>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>
                  Receipt #{receipt.id} · {new Date(receipt.createdAt).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Public summary */}
            {receipt.publicMetadataAvailable && (
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: 8, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Public Summary
                </div>
                <div style={{ fontSize: "0.9375rem", lineHeight: 1.65 }}>{receipt.publicSummary}</div>
              </div>
            )}

            {/* Hashes */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: 16, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Cryptographic Fingerprints
              </div>
              {[
                { label: "Content hash", value: receipt.contentHash, note: "SHA-256 of the original file" },
                { label: "Metadata hash", value: receipt.metadataHash, note: "SHA-256 of the receipt metadata" },
              ].map(({ label, value, note }) => (
                <div key={label} style={{ padding: "12px 0", borderTop: "1px solid var(--color-border)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                    <div style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{label}</div>
                    <button
                      onClick={() => copy(value)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: 4, fontSize: "0.75rem" }}
                    >
                      {copied ? <CheckCircle size={13} color="var(--color-success)" /> : <Copy size={13} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="hash-display">{value}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: 4 }}>{note}</div>
                </div>
              ))}
            </div>

            {/* Details */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: 16, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Receipt Details
              </div>
              {[
                ...(receipt.publicMetadataAvailable ? [
                  { label: "AI-assisted", value: receipt.aiAssisted ? "Yes" : "No" },
                  { label: "Human reviewed", value: receipt.humanReviewed ? "Yes" : "No" },
                  ...(receipt.toolsUsed?.length ? [{ label: "Tools used", value: receipt.toolsUsed.join(", ") }] : []),
                ] : []),
                { label: "Issuer wallet", value: receipt.issuerWallet, mono: true },
                { label: "Registered at", value: new Date(receipt.createdAt).toLocaleString() },
                { label: "Network", value: receipt.network },
                ...(receipt.txHash ? [{ label: "Tx hash", value: receipt.txHash, mono: true }] : []),
                ...(receipt.blockNumber ? [{ label: "Block number", value: String(receipt.blockNumber) }] : []),
              ].map(({ label, value, mono }) => (
                <div key={label} style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 12, padding: "8px 0", borderTop: "1px solid var(--color-border)", alignItems: "flex-start" }}>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>{label}</div>
                  <div style={{ fontSize: "0.875rem", fontFamily: mono ? "var(--font-mono)" : undefined, wordBreak: mono ? "break-all" : undefined }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Disclaimer */}
            <div className="card" style={{ marginBottom: 24, background: "rgba(124,92,252,0.04)", borderColor: "rgba(124,92,252,0.15)", fontSize: "0.8125rem" }}>
              <div style={{ fontWeight: 600, marginBottom: 8, color: "var(--color-accent)" }}>
                {receipt.status === "mock" ? "Demo receipt" : "What this receipt proves"}
              </div>
              <div style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>
                {receipt.status === "mock" ? (
                  <>This receipt was generated in demo mode. Its transaction hash and block number are simulated and do <strong style={{ color: "var(--color-text-primary)" }}>not</strong> exist on the Portaldot blockchain.</>
                ) : (
                  <>This receipt proves that a file with this exact content hash was registered by this wallet on Portaldot at the stated timestamp. It does <strong style={{ color: "var(--color-text-primary)" }}>not</strong> prove legal authorship, guarantee the content is genuine, or prevent others from registering the same hash.</>
                )}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/verify" className="btn-primary" style={{ flex: 1 }}>
                Verify a file against this receipt
              </Link>
              {receipt.txHash && receipt.status !== "mock" && (
                <a
                  href={getAdapter().getTransactionUrl(receipt.txHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  View on Explorer <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
