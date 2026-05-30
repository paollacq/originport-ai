"use client";
import Link from "next/link";
import { Shield, Sparkles, CheckCircle, ArrowRight, Zap, Lock, Globe, Hash, FileCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI-Guided Workflow",
    desc: "Paste context, get a structured receipt plan. The AI classifies your artifact, recommends receipt type, and generates an explainable metadata summary.",
  },
  {
    icon: Lock,
    title: "File Stays Local",
    desc: "Your file never leaves the browser. Only SHA-256 hashes of the content and metadata are anchored on-chain. Privacy by design.",
  },
  {
    icon: Shield,
    title: "Portaldot Native",
    desc: "Built on Portaldot's Substrate stack with an ink! smart contract. Uses POT as gas. Open-source contract, verifiable by anyone.",
  },
  {
    icon: Globe,
    title: "Public Verification",
    desc: "Every receipt has a public page. Anyone can verify a file by re-uploading it — the app recalculates the hash and shows if it matches.",
  },
];

const STEPS = [
  { step: "01", label: "Upload file", desc: "Drop any file. Hash computed locally in the browser." },
  { step: "02", label: "Add context", desc: "Short description: what it is, how it was created." },
  { step: "03", label: "AI Receipt Plan", desc: "AI classifies artifact, generates metadata and summary." },
  { step: "04", label: "Review & confirm", desc: "Edit title, receipt type, tools, AI disclosure." },
  { step: "05", label: "Portaldot transaction", desc: "Content + metadata hashes anchored on-chain via POT." },
  { step: "06", label: "Public receipt", desc: "Share link, verify the file any time, anywhere." },
];

const WHAT_AI_DOES = [
  "Classifies your artifact — AI-assisted, human-reviewed, agent session, document, code",
  "Recommends a receipt type with reasoning",
  "Generates a plain-English public summary",
  "Flags AI-assistance and human review metadata",
  "Explains exactly what will be registered on Portaldot",
  "Explains verification results in language anyone understands",
];

const WHAT_AI_DOES_NOT = [
  "Guarantee legal authorship",
  "Detect whether content is fake or AI-generated",
  "Upload or store your file anywhere",
  "Reveal file contents on-chain",
  "Replace legal or IP counsel",
];

const STATS = [
  { value: "SHA-256", label: "Content fingerprint" },
  { value: "ink!", label: "Smart contract language" },
  { value: "POT", label: "Gas token" },
  { value: "0 bytes", label: "File data on-chain" },
];

export default function Home() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--color-void)" }}>
      {/* Nav */}
      <nav style={{ borderBottom: "1px solid var(--color-border)", padding: "16px 0", position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(12px)", background: "rgba(8,9,13,0.85)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, background: "var(--color-accent)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 12px rgba(124,92,252,0.4)" }}>
              <Shield size={18} color="white" />
            </div>
            <span style={{ fontWeight: 700, fontSize: "1rem", letterSpacing: "-0.02em" }}>OriginPort AI</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Link href="/verify" className="btn-secondary" style={{ padding: "7px 16px", fontSize: "0.875rem" }}>Verify</Link>
            <Link href="/demo" className="btn-secondary" style={{ padding: "7px 16px", fontSize: "0.875rem" }}>Try Demo</Link>
            <Link href="/create" className="btn-primary" style={{ padding: "8px 18px", fontSize: "0.875rem" }}>
              Create Receipt <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: "96px 24px 72px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Background effects */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 50% 0%, rgba(124,92,252,0.08) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg, transparent, rgba(124,92,252,0.4), transparent)" }} />
        
        {/* Subtle dot grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "28px 28px", pointerEvents: "none", maskImage: "radial-gradient(ellipse at center, black 20%, transparent 80%)" }} />

        <div style={{ maxWidth: 780, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px 5px 10px", background: "rgba(124,92,252,0.08)", border: "1px solid rgba(124,92,252,0.2)", borderRadius: 20, fontSize: "0.8125rem", color: "#a78bfa", marginBottom: 32 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 8px", background: "rgba(124,92,252,0.15)", borderRadius: 10, fontSize: "0.75rem", fontWeight: 600 }}>
              <Sparkles size={11} /> S1
            </span>
            AI-Powered Onchain Workflows · Portaldot Hackathon
          </div>

          <h1 style={{ fontSize: "clamp(2.75rem, 7vw, 4.25rem)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.05, margin: "0 0 24px" }}>
            Turn AI-era work into<br />
            <span style={{ background: "linear-gradient(135deg, #7c5cfc, #a78bfa, #7c5cfc)", backgroundClip: "text", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              verifiable onchain receipts
            </span>
          </h1>

          <p style={{ fontSize: "1.1875rem", color: "var(--color-text-secondary)", lineHeight: 1.65, maxWidth: 560, margin: "0 auto 44px" }}>
            Upload a file. Add context. Get an AI-structured provenance plan. 
            Confirm — and anchor it on Portaldot using POT.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 44 }}>
            <Link href="/create" className="btn-primary" style={{ padding: "14px 32px", fontSize: "1.0625rem", boxShadow: "0 0 24px rgba(124,92,252,0.3)" }}>
              Create a Receipt <ArrowRight size={16} />
            </Link>
            <Link href="/demo" className="btn-secondary" style={{ padding: "14px 32px", fontSize: "1.0625rem" }}>
              Try the Demo
            </Link>
          </div>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              { label: "AI Workflow", badge: "badge-ai" },
              { label: "POT Gas", badge: "badge-pot" },
              { label: "File Stays Local", badge: "badge-human" },
              { label: "Open Source", badge: "badge-verified" },
            ].map((b) => (
              <span key={b.label} className={`badge ${b.badge}`}>{b.label}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{ borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)", padding: "24px", background: "var(--color-surface)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: 24 }}>
          {STATS.map((s) => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "1.25rem", fontWeight: 700, color: "var(--color-accent)", letterSpacing: "-0.01em" }}>{s.value}</div>
              <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <section style={{ padding: "72px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <h2 style={{ fontSize: "1.625rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>How it works</h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem" }}>One loop: AI explains → user confirms → Portaldot executes → anyone verifies</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 1, border: "1px solid var(--color-border)", borderRadius: 12, overflow: "hidden" }}>
            {STEPS.map((s, i) => (
              <div key={s.step} style={{ padding: "28px 22px", background: "var(--color-surface)", borderRight: i < STEPS.length - 1 ? "1px solid var(--color-border)" : "none", position: "relative" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", color: "var(--color-accent)", fontWeight: 700, letterSpacing: "0.08em", marginBottom: 12 }}>{s.step}</div>
                <div style={{ fontWeight: 600, fontSize: "0.9375rem", marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", lineHeight: 1.55 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "60px 24px", borderTop: "1px solid var(--color-border)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <h2 style={{ fontSize: "1.625rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Built for the AI era</h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem" }}>Practical provenance for a world where AI is part of the workflow</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
            {FEATURES.map((f) => (
              <div key={f.title} className="card card-hover">
                <div style={{ width: 44, height: 44, background: "rgba(124,92,252,0.08)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18, border: "1px solid rgba(124,92,252,0.15)" }}>
                  <f.icon size={20} color="var(--color-accent)" />
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.9375rem", marginBottom: 8 }}>{f.title}</div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.65 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI honesty section */}
      <section style={{ padding: "60px 24px", borderTop: "1px solid var(--color-border)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 20, fontSize: "0.75rem", color: "#34d399", fontWeight: 600, marginBottom: 14 }}>
              <FileCheck size={12} /> Honest AI Disclosure
            </div>
            <h2 style={{ fontSize: "1.625rem", fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 8px" }}>
              Transparent about what AI can do
            </h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem" }}>
              We don&apos;t overclaim. OriginPort AI proves registered origin, not absolute truth.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div className="card" style={{ borderColor: "rgba(16,185,129,0.15)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, color: "#34d399", fontWeight: 700, fontSize: "0.875rem" }}>
                <CheckCircle size={16} /> AI does
              </div>
              {WHAT_AI_DOES.map((item) => (
                <div key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "7px 0", borderTop: "1px solid var(--color-border)", fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: 1.5 }}>
                  <span style={{ color: "#34d399", flexShrink: 0, marginTop: 2 }}>✓</span>
                  {item}
                </div>
              ))}
            </div>
            <div className="card" style={{ borderColor: "rgba(239,68,68,0.12)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, color: "#f87171", fontWeight: 700, fontSize: "0.875rem" }}>
                <Zap size={16} /> AI does NOT
              </div>
              {WHAT_AI_DOES_NOT.map((item) => (
                <div key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "7px 0", borderTop: "1px solid var(--color-border)", fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: 1.5 }}>
                  <span style={{ color: "#f87171", flexShrink: 0, marginTop: 2 }}>✗</span>
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Quote block */}
          <div style={{ marginTop: 24, padding: "20px 24px", borderLeft: "3px solid var(--color-accent)", background: "rgba(124,92,252,0.04)", borderRadius: "0 8px 8px 0" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", color: "var(--color-text-secondary)", lineHeight: 1.75 }}>
              <span style={{ color: "#a78bfa" }}>✓</span> &quot;This file matches the registered content hash.&quot;<br />
              <span style={{ color: "#a78bfa" }}>✓</span> &quot;This receipt was registered by this wallet.&quot;<br />
              <span style={{ color: "#f87171" }}>✗</span> &quot;This proves legal authorship.&quot; — <em style={{ color: "var(--color-text-secondary)", opacity: 0.7 }}>we never say this</em>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 24px", textAlign: "center", borderTop: "1px solid var(--color-border)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 50% 100%, rgba(124,92,252,0.07) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 20 }}>
            <Hash size={14} color="var(--color-accent)" />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--color-accent)" }}>originport.ai.receipt.v1</span>
          </div>
          <h2 style={{ fontSize: "2.25rem", fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 16 }}>
            Ready to anchor your work?
          </h2>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "1rem", marginBottom: 36, maxWidth: 440, margin: "0 auto 36px" }}>
            Create a provenance receipt in under 2 minutes. No wallet required for the demo.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/create" className="btn-primary" style={{ padding: "14px 36px", fontSize: "1rem", boxShadow: "0 0 24px rgba(124,92,252,0.25)" }}>
              Create Receipt <ArrowRight size={16} />
            </Link>
            <Link href="/verify" className="btn-secondary" style={{ padding: "14px 36px", fontSize: "1rem" }}>
              Verify a Receipt
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--color-border)", padding: "28px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 24, height: 24, background: "var(--color-accent)", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={13} color="white" />
            </div>
            <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>OriginPort AI</span>
          </div>
          <p style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", margin: 0 }}>
            Built on Portaldot · POT gas · MIT License · Portaldot Mini Hackathon S1
          </p>
          <div style={{ display: "flex", gap: 16 }}>
            <Link href="/create" style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", textDecoration: "none" }}>Create</Link>
            <Link href="/verify" style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", textDecoration: "none" }}>Verify</Link>
            <Link href="/demo" style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", textDecoration: "none" }}>Demo</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
