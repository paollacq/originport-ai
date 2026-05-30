"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play, CheckCircle, Shield, Sparkles, ExternalLink } from "lucide-react";
import { getAdapter } from "@/lib/portaldotAdapter";
import { generateStringHash, generateMetadataHash, canonicalizeMetadata, shortHash } from "@/lib/hash";
import { generateReceiptPlan } from "@/lib/aiReceiptPlanner";
import { AIReceiptPlan, RECEIPT_TYPE_LABELS } from "@/lib/types";

const DEMO_CONTEXT = "This is an AI-assisted client landing page delivery I created with ChatGPT and Cursor. I reviewed and edited the final output. Delivered to a startup client for their product launch.";
const DEMO_FILENAME = "startup-landing-page-v3.html";
const DEMO_CONTENT = `<!DOCTYPE html><html><head><title>Startup Landing Page</title></head><body><h1>Welcome to our product</h1><p>AI-assisted design, human reviewed and approved.</p></body></html>`;

type DemoStep = "intro" | "hash" | "ai-plan" | "tx-preview" | "receipt";

export default function DemoPage() {
  const [demoStep, setDemoStep] = useState<DemoStep>("intro");
  const [contentHash, setContentHash] = useState("");
  const [metadataHash, setMetadataHash] = useState("");
  const [plan, setPlan] = useState<AIReceiptPlan | null>(null);
  const [receiptId, setReceiptId] = useState("");
  const [txHash, setTxHash] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const runHash = async () => {
    setIsRunning(true);
    const hash = await generateStringHash(DEMO_CONTENT);
    setContentHash(hash);
    await delay(600);
    setIsRunning(false);
    setDemoStep("hash");
  };

  const runAI = async () => {
    setIsRunning(true);
    const p = await generateReceiptPlan(DEMO_FILENAME, DEMO_CONTENT.length, DEMO_CONTEXT);
    setPlan(p);
    const metaObj = {
      schema: "originport.ai.receipt.v1",
      title: p.title,
      receiptType: p.receiptType,
      contentHash,
      aiAssisted: p.aiAssisted,
      toolsUsed: p.toolsUsed,
      humanReviewed: p.humanReviewed,
      publicSummary: p.publicSummary,
      issuerWallet: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
      createdAt: new Date().toISOString(),
    };
    const mHash = await generateMetadataHash(canonicalizeMetadata(metaObj));
    setMetadataHash(mHash);
    await delay(400);
    setIsRunning(false);
    setDemoStep("ai-plan");
  };

  const runTransaction = async () => {
    setIsRunning(true);
    setDemoStep("tx-preview");
    await delay(2000);
    const adapter = getAdapter();
    const result = await adapter.createReceipt({
      contentHash,
      metadataHash,
      receiptType: plan!.receiptType,
      title: plan!.title,
      publicSummary: plan!.publicSummary,
      aiAssisted: plan!.aiAssisted,
      toolsUsed: plan!.toolsUsed,
      humanReviewed: plan!.humanReviewed,
      walletAddress: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
    });
    setIsRunning(false);
    if (result.success) {
      setReceiptId(result.receiptId!);
      setTxHash(result.txHash!);
      setDemoStep("receipt");
    }
  };

  const reset = () => {
    setDemoStep("intro");
    setContentHash("");
    setMetadataHash("");
    setPlan(null);
    setReceiptId("");
    setTxHash("");
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-void)" }}>
      <nav style={{ borderBottom: "1px solid var(--color-border)", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
          <ArrowLeft size={16} /> OriginPort AI
        </Link>
        <span style={{ color: "var(--color-border)" }}>·</span>
        <span style={{ fontSize: "0.875rem", color: "var(--color-text-primary)", fontWeight: 500 }}>Demo Workflow</span>
        <span className="badge badge-mock" style={{ marginLeft: "auto" }}>Demo Mode</span>
      </nav>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
        {/* Progress */}
        <div style={{ display: "flex", gap: 0, marginBottom: 48 }}>
          {(["intro", "hash", "ai-plan", "tx-preview", "receipt"] as DemoStep[]).map((s, i, arr) => {
            const steps = arr;
            const idx = steps.indexOf(demoStep);
            const done = i < idx;
            const active = i === idx;
            const labels = ["Start", "Hash", "AI Plan", "Transaction", "Receipt"];
            return (
              <div key={s} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
                  {i > 0 && <div style={{ flex: 1, height: 1, background: done ? "var(--color-success)" : "var(--color-border)" }} />}
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    background: done ? "var(--color-success)" : active ? "var(--color-accent)" : "var(--color-surface)",
                    border: `1px solid ${done ? "var(--color-success)" : active ? "var(--color-accent)" : "var(--color-border)"}`,
                    flexShrink: 0,
                  }}>
                    {done ? <CheckCircle size={13} color="white" /> : <span style={{ fontSize: "0.7rem", fontWeight: 600, color: active ? "white" : "var(--color-text-secondary)" }}>{i + 1}</span>}
                  </div>
                  {i < arr.length - 1 && <div style={{ flex: 1, height: 1, background: done ? "var(--color-success)" : "var(--color-border)" }} />}
                </div>
                <div style={{ fontSize: "0.7rem", color: active ? "var(--color-text-primary)" : "var(--color-text-secondary)", textAlign: "center" }}>{labels[i]}</div>
              </div>
            );
          })}
        </div>

        {demoStep === "intro" && (
          <div className="step-enter">
            <h1 style={{ fontSize: "1.875rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 12 }}>Demo: AI-Assisted Delivery</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", lineHeight: 1.65, marginBottom: 28 }}>
              Watch the full OriginPort AI workflow with a pre-loaded example. This simulates registering an AI-assisted web delivery on Portaldot.
            </p>

            <div className="card" style={{ marginBottom: 24 }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.05em" }}>Demo file</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{DEMO_FILENAME}</div>
              <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", marginBottom: 12 }}>{DEMO_CONTENT.length} bytes</div>
              <div className="divider" style={{ marginBottom: 12 }} />
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 }}>User context</div>
              <div style={{ fontSize: "0.875rem", lineHeight: 1.65, color: "var(--color-text-secondary)", padding: "10px 14px", background: "var(--color-surface)", borderRadius: 8 }}>
                &ldquo;{DEMO_CONTEXT}&rdquo;
              </div>
            </div>

            <button className="btn-primary" onClick={runHash} disabled={isRunning} style={{ width: "100%" }}>
              <Play size={16} /> Start Demo Workflow
            </button>
          </div>
        )}

        {demoStep === "hash" && (
          <div className="step-enter">
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
              <CheckCircle size={20} color="var(--color-success)" />
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>Content hash computed</h2>
            </div>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 24 }}>
              SHA-256 computed locally in the browser. The file never left your device.
            </p>
            <div className="card" style={{ marginBottom: 24 }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 500, marginBottom: 8, color: "var(--color-text-secondary)" }}>SHA-256 content hash</div>
              <div className="hash-display" style={{ color: "var(--color-success)" }}>{contentHash}</div>
            </div>
            <button className="btn-primary" onClick={runAI} disabled={isRunning} style={{ width: "100%" }}>
              Generate AI Receipt Plan <Sparkles size={16} />
            </button>
          </div>
        )}

        {demoStep === "ai-plan" && plan && (
          <div className="step-enter">
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
              <Sparkles size={20} color="var(--color-accent)" />
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>AI Receipt Plan</h2>
            </div>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 24 }}>
              The AI analyzed the file and context. Here&apos;s the structured receipt plan.
            </p>

            <div className="card" style={{ marginBottom: 16 }}>
              {[
                { label: "Title", value: plan.title },
                { label: "Receipt type", value: RECEIPT_TYPE_LABELS[plan.receiptType] },
                { label: "AI-assisted", value: plan.aiAssisted ? "Yes" : "No" },
                { label: "Tools used", value: plan.toolsUsed.join(", ") || "—" },
                { label: "Human reviewed", value: plan.humanReviewed ? "Yes" : "No" },
                { label: "Public summary", value: plan.publicSummary },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, padding: "8px 0", borderTop: "1px solid var(--color-border)", alignItems: "flex-start" }}>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>{label}</div>
                  <div style={{ fontSize: "0.875rem" }}>{value}</div>
                </div>
              ))}
            </div>

            <div className="card" style={{ marginBottom: 24, background: "rgba(124,92,252,0.04)", borderColor: "rgba(124,92,252,0.2)", fontSize: "0.875rem" }}>
              <strong style={{ color: "var(--color-accent)" }}>Plain-English Explanation: </strong>
              <span style={{ color: "var(--color-text-secondary)" }}>{plan.plainEnglishExplanation}</span>
            </div>

            <button className="btn-primary" onClick={runTransaction} disabled={isRunning} style={{ width: "100%" }}>
              Preview & Submit Transaction <Shield size={16} />
            </button>
          </div>
        )}

        {demoStep === "tx-preview" && isRunning && (
          <div className="step-enter" style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ width: 64, height: 64, background: "rgba(124,92,252,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <Shield size={28} color="var(--color-accent)" style={{ animation: "pulse 1.5s ease-in-out infinite" }} />
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 8 }}>Submitting to Portaldot</h2>
            <p style={{ color: "var(--color-text-secondary)" }}>Anchoring hashes in the ink! contract using POT as gas…</p>
          </div>
        )}

        {demoStep === "receipt" && (
          <div className="step-enter">
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
              <CheckCircle size={24} color="var(--color-success)" />
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>Receipt created on Portaldot!</h2>
            </div>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 24 }}>
              The provenance receipt is now anchored onchain.
            </p>

            <div className="card glow-success" style={{ marginBottom: 24 }}>
              {[
                { label: "Receipt ID", value: `#${receiptId}`, mono: false },
                { label: "Tx hash", value: shortHash(txHash, 12), mono: true },
                { label: "Content hash", value: shortHash(contentHash, 12), mono: true },
                { label: "Metadata hash", value: shortHash(metadataHash, 12), mono: true },
                { label: "Gas token", value: "POT — Portaldot native" },
                { label: "Network", value: getAdapter().networkName },
                { label: "Status", value: "✓ Confirmed" },
              ].map(({ label, value, mono }) => (
                <div key={label} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, padding: "8px 0", borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>{label}</div>
                  <div style={{ fontSize: "0.875rem", fontFamily: mono ? "var(--font-mono)" : undefined }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href={`/receipt/${receiptId}`} className="btn-primary">
                View Public Receipt <ExternalLink size={16} />
              </Link>
              <Link href="/verify" className="btn-secondary">
                Try Verification
              </Link>
              <button className="btn-secondary" onClick={reset}>
                <ArrowLeft size={16} /> Reset Demo
              </button>
            </div>

            <div className="card" style={{ marginTop: 24, background: "rgba(16,185,129,0.04)", borderColor: "rgba(16,185,129,0.15)", fontSize: "0.8125rem" }}>
              <div style={{ fontWeight: 600, marginBottom: 6, color: "var(--color-success)" }}>What just happened?</div>
              <div style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>
                1. The file content was hashed locally (SHA-256) — the file never left the browser.<br />
                2. The AI analyzed the context and generated a structured receipt plan.<br />
                3. The content hash and metadata hash were anchored in the OriginReceiptRegistry ink! contract on Portaldot.<br />
                4. POT was used as gas. Anyone can now verify this receipt by re-uploading the original file.
              </div>
            </div>
          </div>
        )}

        <div style={{ marginTop: 40, padding: "20px 0", borderTop: "1px solid var(--color-border)", display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/create" className="btn-secondary" style={{ fontSize: "0.875rem" }}>
            Create Real Receipt <ArrowRight size={14} />
          </Link>
          <Link href="/" className="btn-secondary" style={{ fontSize: "0.875rem" }}>
            Back to Home
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.7;transform:scale(0.96)} }
      `}</style>
    </div>
  );
}

function delay(ms: number) { return new Promise((r) => setTimeout(r, ms)); }
