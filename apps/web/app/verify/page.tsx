"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, Upload, CheckCircle, XCircle, Loader2, ExternalLink, Shield, AlertTriangle } from "lucide-react";
import { generateContentHash, shortHash } from "@/lib/hash";
import { getAdapter } from "@/lib/portaldotAdapter";
import { OriginReceipt, RECEIPT_TYPE_LABELS } from "@/lib/types";

type VerifyMethod = "hash" | "id" | "reupload";
type VerifyResult = { found: true; receipt: OriginReceipt } | { found: false };

export default function VerifyPage() {
  const [method, setMethod] = useState<VerifyMethod>("reupload");
  const [inputHash, setInputHash] = useState("");
  const [inputId, setInputId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [computedHash, setComputedHash] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState("");

  const handleFile = async (f: File) => {
    setFile(f);
    setVerifyResult(null);
    const hash = await generateContentHash(f);
    setComputedHash(hash);
  };

  const verify = async () => {
    setIsVerifying(true);
    setError("");
    setVerifyResult(null);
    const adapter = getAdapter();

    try {
      let receipt: OriginReceipt | null = null;

      if (method === "reupload" && computedHash) {
        receipt = await adapter.verifyByContentHash(computedHash);
      } else if (method === "hash" && inputHash.trim()) {
        const clean = inputHash.trim().startsWith("0x") ? inputHash.trim() : "0x" + inputHash.trim();
        receipt = await adapter.verifyByContentHash(clean);
      } else if (method === "id" && inputId.trim()) {
        receipt = await adapter.getReceipt(inputId.trim());
      } else {
        setError("Please provide input to verify.");
        setIsVerifying(false);
        return;
      }

      setVerifyResult(receipt ? { found: true, receipt } : { found: false });
    } catch {
      setError("Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-void)" }}>
      <nav style={{ borderBottom: "1px solid var(--color-border)", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
          <ArrowLeft size={16} /> OriginPort AI
        </Link>
        <span style={{ color: "var(--color-border)" }}>·</span>
        <span style={{ fontSize: "0.875rem", color: "var(--color-text-primary)", fontWeight: 500 }}>Verify Receipt</span>
      </nav>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 24px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Verify a receipt</h1>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 36 }}>
          Check if a file or hash matches a registered onchain receipt.
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {([
            { id: "reupload" as VerifyMethod, label: "Re-upload file", icon: Upload },
            { id: "hash" as VerifyMethod, label: "Paste hash", icon: Shield },
            { id: "id" as VerifyMethod, label: "Receipt ID", icon: Search },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setMethod(id); setVerifyResult(null); setError(""); }}
              style={{
                flex: 1, padding: "10px 8px", borderRadius: 8,
                border: `1px solid ${method === id ? "var(--color-accent)" : "var(--color-border)"}`,
                background: method === id ? "rgba(124,92,252,0.08)" : "var(--color-surface)",
                color: method === id ? "var(--color-accent)" : "var(--color-text-secondary)",
                cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                fontSize: "0.8125rem", fontWeight: 500, transition: "all 0.2s",
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>

        {method === "reupload" && (
          <div
            style={{
              border: `2px dashed ${file ? "var(--color-accent)" : "var(--color-border-light)"}`,
              borderRadius: 12, padding: "36px 24px", textAlign: "center",
              background: "var(--color-surface)", cursor: "pointer", marginBottom: 20,
            }}
            onClick={() => document.getElementById("verify-file")?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
          >
            <input id="verify-file" type="file" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
            {file ? (
              <div>
                <Shield size={28} color="var(--color-accent)" style={{ marginBottom: 10 }} />
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{file.name}</div>
                <div className="hash-display" style={{ maxWidth: 400, margin: "8px auto 0" }}>{shortHash(computedHash, 16)}</div>
              </div>
            ) : (
              <div>
                <Upload size={28} color="var(--color-text-secondary)" style={{ marginBottom: 10 }} />
                <div style={{ fontWeight: 500, marginBottom: 4 }}>Drop the file you want to verify</div>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>We&apos;ll compute its hash locally and compare against onchain receipts</div>
              </div>
            )}
          </div>
        )}

        {method === "hash" && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, marginBottom: 8 }}>Content hash</label>
            <input className="input mono" value={inputHash} onChange={(e) => setInputHash(e.target.value)} placeholder="0x1a2b3c4d…" />
          </div>
        )}

        {method === "id" && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, marginBottom: 8 }}>Receipt ID</label>
            <input className="input" value={inputId} onChange={(e) => setInputId(e.target.value)} placeholder="000001" />
          </div>
        )}

        {error && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 14px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, marginBottom: 16, fontSize: "0.875rem", color: "#fca5a5" }}>
            <AlertTriangle size={15} /> {error}
          </div>
        )}

        <button
          className="btn-primary"
          onClick={verify}
          disabled={isVerifying || (method === "reupload" && !computedHash) || (method === "hash" && !inputHash) || (method === "id" && !inputId)}
          style={{ width: "100%", marginBottom: 32 }}
        >
          {isVerifying ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Verifying…</> : <><Search size={16} /> Verify on Portaldot</>}
        </button>

        {verifyResult && !verifyResult.found && (
          <div className="card step-enter" style={{ textAlign: "center", padding: "36px 24px" }}>
            <XCircle size={40} color="#f87171" style={{ marginBottom: 12 }} />
            <div style={{ fontWeight: 600, fontSize: "1.1rem", marginBottom: 8, color: "#f87171" }}>No match found</div>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
              No onchain receipt was found for {method === "reupload" ? "this file" : "this identifier"}.
              The file may not have been registered, or it was modified since registration.
            </div>
          </div>
        )}

        {verifyResult && verifyResult.found && (
          <div className="card step-enter glow-success">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <CheckCircle size={24} color="var(--color-success)" />
              <div>
                <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--color-success)" }}>Match confirmed</div>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>
                  {method === "reupload" ? "This file matches a registered receipt." : "Receipt found on Portaldot."}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: 4, color: "var(--color-text-secondary)" }}>AI Explanation</div>
              <div style={{ fontSize: "0.875rem", lineHeight: 1.65, color: "var(--color-text-secondary)", padding: "10px 14px", background: "var(--color-surface)", borderRadius: 8 }}>
                {method === "reupload"
                  ? `The file "${file?.name}" produces a content hash matching receipt #${verifyResult.receipt.id}, registered at ${new Date(verifyResult.receipt.createdAt).toLocaleString()}.`
                  : `Receipt #${verifyResult.receipt.id} was registered on Portaldot at ${new Date(verifyResult.receipt.createdAt).toLocaleString()}.`}
                {" "}This proves registered origin and timestamp — not legal authorship.
              </div>
            </div>

              {[
                { label: "Receipt ID", value: verifyResult.receipt.id },
                ...(verifyResult.receipt.publicMetadataAvailable ? [{ label: "Title", value: verifyResult.receipt.title }] : []),
                { label: "Receipt type", value: RECEIPT_TYPE_LABELS[verifyResult.receipt.receiptType] },
                ...(verifyResult.receipt.publicMetadataAvailable ? [
                  { label: "AI-assisted", value: verifyResult.receipt.aiAssisted ? "Yes" : "No" },
                  { label: "Human reviewed", value: verifyResult.receipt.humanReviewed ? "Yes" : "No" },
                ] : []),
              { label: "Issuer wallet", value: shortHash(verifyResult.receipt.issuerWallet, 8) },
              { label: "Registered at", value: new Date(verifyResult.receipt.createdAt).toLocaleString() },
              { label: "Network", value: verifyResult.receipt.network },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, padding: "8px 0", borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>{label}</div>
                <div style={{ fontSize: "0.875rem" }}>{String(value)}</div>
              </div>
            ))}

            <div style={{ marginTop: 20 }}>
              <Link href={`/receipt/${verifyResult.receipt.id}`} className="btn-secondary" style={{ width: "100%", justifyContent: "center" }}>
                View Full Public Receipt <ExternalLink size={14} />
              </Link>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
