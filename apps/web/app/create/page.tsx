"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  Upload, Sparkles, Eye, CheckCircle, ArrowRight, ArrowLeft,
  Shield, FileText, X, Loader2, AlertTriangle, ExternalLink
} from "lucide-react";
import { generateContentHash, generateMetadataHash, canonicalizeMetadata, shortHash } from "@/lib/hash";
import { generateReceiptPlan } from "@/lib/aiReceiptPlanner";
import { getAdapter, WalletAccount } from "@/lib/portaldotAdapter";
import { AIReceiptPlan, ReceiptType, RECEIPT_TYPE_LABELS, CreateStep } from "@/lib/types";

const STEPS: { id: CreateStep; label: string; icon: React.ElementType }[] = [
  { id: "upload", label: "Upload", icon: Upload },
  { id: "context", label: "Context", icon: FileText },
  { id: "ai-plan", label: "AI Plan", icon: Sparkles },
  { id: "review", label: "Review", icon: Eye },
  { id: "tx-preview", label: "Confirm", icon: Shield },
  { id: "success", label: "Done", icon: CheckCircle },
];

const RECEIPT_TYPES: ReceiptType[] = [
  "AI_ASSISTED_WORK",
  "HUMAN_REVIEWED_DELIVERY",
  "AGENT_SESSION",
  "DOCUMENT_PROOF",
  "CODE_OR_REPORT",
];

function StepHeader({ current }: { current: CreateStep }) {
  const currentIdx = STEPS.findIndex((s) => s.id === current);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 40 }}>
      {STEPS.map((s, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <div key={s.id} style={{ display: "flex", alignItems: "center", flex: i < STEPS.length - 1 ? 1 : undefined }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: done ? "var(--color-success)" : active ? "var(--color-accent)" : "var(--color-surface)",
              border: `1px solid ${done ? "var(--color-success)" : active ? "var(--color-accent)" : "var(--color-border)"}`,
              flexShrink: 0,
              transition: "all 0.3s",
            }}>
              {done ? <CheckCircle size={14} color="white" /> : <s.icon size={14} color={active ? "white" : "var(--color-text-secondary)"} />}
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 1, background: i < currentIdx ? "var(--color-success)" : "var(--color-border)", margin: "0 6px", transition: "background 0.3s" }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function CreatePage() {
  const [step, setStep] = useState<CreateStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [contentHash, setContentHash] = useState("");
  const [userContext, setUserContext] = useState("");
  const [plan, setPlan] = useState<AIReceiptPlan | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [metadataHash, setMetadataHash] = useState("");
  const [gasEstimate, setGasEstimate] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [receiptId, setReceiptId] = useState("");
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");
  const [walletAccounts, setWalletAccounts] = useState<WalletAccount[]>([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);

  // Editable plan fields
  const [editTitle, setEditTitle] = useState("");
  const [editType, setEditType] = useState<ReceiptType>("DOCUMENT_PROOF");
  const [editAiAssisted, setEditAiAssisted] = useState(false);
  const [editHumanReviewed, setEditHumanReviewed] = useState(false);
  const [editTools, setEditTools] = useState("");

  const [isDragging, setIsDragging] = useState(false);

  const handleFileDrop = useCallback(async (f: File) => {
    setFile(f);
    setError("");
    const hash = await generateContentHash(f);
    setContentHash(hash);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFileDrop(f);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFileDrop(f);
  };

  const goToContext = () => {
    if (!file) { setError("Please select a file first."); return; }
    setStep("context");
  };

  const handleContextKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && userContext.trim()) {
      goToAIPlan();
    }
  };

  const goToAIPlan = async () => {
    if (!userContext.trim()) { setError("Please add some context about your work."); return; }
    setError("");
    setIsGeneratingPlan(true);
    setStep("ai-plan");
    try {
      const generated = await generateReceiptPlan(file!.name, file!.size, userContext);
      setPlan(generated);
      setEditTitle(generated.title);
      setEditType(generated.receiptType);
      setEditAiAssisted(generated.aiAssisted);
      setEditHumanReviewed(generated.humanReviewed);
      setEditTools(generated.toolsUsed.join(", "));
    } catch {
      setError("Failed to generate AI plan. Using defaults.");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const goToReview = () => setStep("review");

  const handleConnectWallet = async () => {
    setIsConnectingWallet(true);
    setError("");
    try {
      const adapter = getAdapter();
      const accounts = await adapter.connectWallet();
      setWalletAccounts(accounts);
      const selected = adapter.walletAddress || accounts[0].address;
      adapter.selectWallet(selected);
      setWalletAddress(selected);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet.");
    } finally {
      setIsConnectingWallet(false);
    }
  };

  const handleSelectWallet = (address: string) => {
    getAdapter().selectWallet(address);
    setWalletAddress(address);
  };

  const goToTxPreview = async () => {
    const adapter = getAdapter();
    if (!adapter.isMockMode && !walletAddress) {
      setError("Connect and select a wallet account before previewing the transaction.");
      return;
    }

    setError("");
    // Build metadata and hash it
    const metaObj = {
      schema: "originport.ai.receipt.v1",
      title: editTitle,
      receiptType: editType,
      contentHash,
      aiAssisted: editAiAssisted,
      toolsUsed: editTools.split(",").map((t) => t.trim()).filter(Boolean),
      humanReviewed: editHumanReviewed,
      publicSummary: plan?.publicSummary ?? "",
      issuerWallet: walletAddress || "demo-wallet",
      createdAt: new Date().toISOString(),
    };
    const metaJson = canonicalizeMetadata(metaObj);
    const mHash = await generateMetadataHash(metaJson);
    setMetadataHash(mHash);

    try {
      const gas = await adapter.estimateGas({
        contentHash,
        metadataHash: mHash,
        receiptType: editType,
        title: editTitle,
        publicSummary: plan?.publicSummary ?? "",
        aiAssisted: editAiAssisted,
        toolsUsed: editTools.split(",").map((t) => t.trim()).filter(Boolean),
        humanReviewed: editHumanReviewed,
        walletAddress: walletAddress || "demo-wallet",
      });
      setGasEstimate(gas);
      setStep("tx-preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to estimate transaction gas.");
    }
  };

  const handleCreateReceipt = async () => {
    setIsCreating(true);
    setError("");
    const adapter = getAdapter();
    const tools = editTools.split(",").map((t) => t.trim()).filter(Boolean);
    const result = await adapter.createReceipt({
      contentHash,
      metadataHash,
      receiptType: editType,
      title: editTitle,
      publicSummary: plan?.publicSummary ?? "",
      aiAssisted: editAiAssisted,
      toolsUsed: tools,
      humanReviewed: editHumanReviewed,
      walletAddress: walletAddress || "demo-wallet",
    });
    setIsCreating(false);
    if (result.success) {
      setReceiptId(result.receiptId!);
      setTxHash(result.txHash!);
      setStep("success");
    } else {
      setError(result.error ?? "Transaction failed.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-void)" }}>
      {/* Nav */}
      <nav style={{ borderBottom: "1px solid var(--color-border)", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
          <ArrowLeft size={16} /> OriginPort AI
        </Link>
        <span style={{ color: "var(--color-border)" }}>·</span>
        <span style={{ fontSize: "0.875rem", color: "var(--color-text-primary)", fontWeight: 500 }}>Create Receipt</span>
        {getAdapter().isMockMode && (
          <span className="badge badge-mock" style={{ marginLeft: "auto" }}>Demo Mode</span>
        )}
      </nav>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 24px" }}>
        <StepHeader current={step} />

        {error && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "12px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, marginBottom: 24, fontSize: "0.875rem", color: "#fca5a5" }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            {error}
          </div>
        )}

        {/* STEP: upload */}
        {step === "upload" && (
          <div className="step-enter">
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Upload your file</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 32 }}>
              The file never leaves your browser. We compute a SHA-256 hash locally.
            </p>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              style={{
                border: `2px dashed ${file ? "var(--color-success)" : isDragging ? "var(--color-accent)" : "var(--color-border-light)"}`,
                borderRadius: 12, padding: "48px 24px", textAlign: "center",
                background: file ? "rgba(16,185,129,0.04)" : isDragging ? "rgba(124,92,252,0.06)" : "var(--color-surface)",
                cursor: "pointer", transition: "all 0.2s", marginBottom: 20,
              }}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <input id="file-input" type="file" style={{ display: "none" }} onChange={handleFileInput} />
              {file ? (
                <div>
                  <CheckCircle size={32} color="var(--color-success)" style={{ marginBottom: 12 }} />
                  <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: 4 }}>{file.name}</div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", marginBottom: 12 }}>
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                  <div className="hash-display" style={{ maxWidth: 400, margin: "0 auto" }}>
                    {shortHash(contentHash, 12)}
                  </div>
                </div>
              ) : (
                <div>
                  <Upload size={32} color="var(--color-text-secondary)" style={{ marginBottom: 12 }} />
                  <div style={{ fontWeight: 500, fontSize: "1rem", marginBottom: 4 }}>Drop a file here</div>
                  <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>or click to browse · any format</div>
                </div>
              )}
            </div>

            {file && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 8, marginBottom: 20, fontSize: "0.8125rem" }}>
                <CheckCircle size={13} color="var(--color-success)" />
                <span style={{ color: "var(--color-text-secondary)" }}>Content hash: </span>
                <span className="mono" style={{ color: "var(--color-success)", fontSize: "0.75rem" }}>{shortHash(contentHash)}</span>
                <button onClick={(e) => { e.stopPropagation(); setFile(null); setContentHash(""); }} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)" }}>
                  <X size={14} />
                </button>
              </div>
            )}

            <button className="btn-primary" onClick={goToContext} disabled={!file} style={{ width: "100%" }}>
              Continue <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* STEP: context */}
        {step === "context" && (
          <div className="step-enter">
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Describe your work</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 32 }}>
              A short description helps the AI classify your artifact and generate better metadata.
            </p>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, marginBottom: 8 }}>
                What is this file and how was it created?
              </label>
              <textarea
                className="input"
                rows={5}
                placeholder="e.g. This is an AI-assisted landing page delivery I created with ChatGPT and Cursor for a client project. I reviewed and edited the output myself."
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                onKeyDown={handleContextKeyDown}
                style={{ resize: "vertical" }}
              />
              <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", marginTop: 6 }}>
                Tip: mention if AI was involved, what tools you used, and who it&apos;s for. Press <kbd style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", padding: "1px 5px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 4 }}>⌘ Enter</kbd> to continue.
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-secondary" onClick={() => setStep("upload")}>
                <ArrowLeft size={16} /> Back
              </button>
              <button className="btn-primary" onClick={goToAIPlan} disabled={!userContext.trim()} style={{ flex: 1 }}>
                Generate AI Receipt Plan <Sparkles size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP: ai-plan */}
        {step === "ai-plan" && (
          <div className="step-enter">
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>AI Receipt Plan</h1>
            {isGeneratingPlan ? (
              <div style={{ textAlign: "center", padding: "80px 0" }}>
                <Loader2 size={32} color="var(--color-accent)" style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
                <div style={{ color: "var(--color-text-secondary)" }}>Analyzing your artifact…</div>
              </div>
            ) : plan ? (
              <div>
                <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 28 }}>
                  The AI analyzed your file and context. Review the plan below, then edit in the next step.
                </p>
                <div className="card" style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                    <Sparkles size={16} color="var(--color-accent)" />
                    <span style={{ fontWeight: 600 }}>Generated Receipt Plan</span>
                    <span className="badge badge-ai" style={{ marginLeft: "auto" }}>AI Analysis</span>
                  </div>

                  {[
                    { label: "Title", value: plan.title },
                    { label: "Receipt type", value: RECEIPT_TYPE_LABELS[plan.receiptType] },
                    { label: "AI-assisted", value: plan.aiAssisted ? "Yes" : "No" },
                    { label: "Human reviewed", value: plan.humanReviewed ? "Yes" : "No" },
                    ...(plan.toolsUsed.length ? [{ label: "Tools used", value: plan.toolsUsed.join(", ") }] : []),
                    { label: "Public summary", value: plan.publicSummary },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, padding: "10px 0", borderTop: "1px solid var(--color-border)", alignItems: "flex-start" }}>
                      <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", fontWeight: 500 }}>{label}</div>
                      <div style={{ fontSize: "0.875rem" }}>{value}</div>
                    </div>
                  ))}
                </div>

                <div className="card" style={{ marginBottom: 24, background: "rgba(124,92,252,0.04)", borderColor: "rgba(124,92,252,0.2)" }}>
                  <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--color-accent)", marginBottom: 8 }}>
                    Plain-English Explanation
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.65 }}>
                    {plan.plainEnglishExplanation}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12 }}>
                  <button className="btn-secondary" onClick={() => setStep("context")}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button className="btn-primary" onClick={goToReview} style={{ flex: 1 }}>
                    Review & Edit <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* STEP: review */}
        {step === "review" && plan && (
          <div className="step-enter">
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Review metadata</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 28 }}>
              Edit anything before anchoring on-chain. This is your last chance to adjust.
            </p>

            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>Receipt title</label>
                <input className="input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>Receipt type</label>
                <select className="input" value={editType} onChange={(e) => setEditType(e.target.value as ReceiptType)}>
                  {RECEIPT_TYPES.map((t) => (
                    <option key={t} value={t}>{RECEIPT_TYPE_LABELS[t]}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>Tools used (comma-separated)</label>
                <input className="input" value={editTools} onChange={(e) => setEditTools(e.target.value)} placeholder="ChatGPT, Cursor, Midjourney…" />
              </div>
              <div style={{ display: "flex", gap: 24 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.875rem" }}>
                  <input type="checkbox" checked={editAiAssisted} onChange={(e) => setEditAiAssisted(e.target.checked)} />
                  AI-assisted
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.875rem" }}>
                  <input type="checkbox" checked={editHumanReviewed} onChange={(e) => setEditHumanReviewed(e.target.checked)} />
                  Human-reviewed
                </label>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 24, fontSize: "0.8125rem" }}>
              <div style={{ color: "var(--color-text-secondary)", marginBottom: 8, fontWeight: 500 }}>Content hash (read-only)</div>
              <div className="hash-display">{contentHash}</div>
            </div>

            {!getAdapter().isMockMode && (
              <div className="card" style={{ marginBottom: 24 }}>
                <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: 10 }}>Wallet account</div>
                {walletAccounts.length ? (
                  <select className="input" value={walletAddress} onChange={(e) => handleSelectWallet(e.target.value)}>
                    {walletAccounts.map((account) => (
                      <option key={account.address} value={account.address}>
                        {account.name} - {account.address}
                      </option>
                    ))}
                  </select>
                ) : (
                  <button className="btn-secondary" onClick={handleConnectWallet} disabled={isConnectingWallet}>
                    {isConnectingWallet ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Connecting wallet…</> : "Connect wallet"}
                  </button>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-secondary" onClick={() => setStep("ai-plan")}>
                <ArrowLeft size={16} /> Back
              </button>
              <button className="btn-primary" onClick={goToTxPreview} disabled={!editTitle.trim()} style={{ flex: 1 }}>
                Preview transaction <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP: tx-preview */}
        {step === "tx-preview" && (
          <div className="step-enter">
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Transaction preview</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 28 }}>
              Review what will be registered on Portaldot before confirming.
            </p>

            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: "0.9375rem", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Shield size={16} color="var(--color-accent)" />
                This transaction WILL register
              </div>
              {[
                { label: "Content hash", value: shortHash(contentHash) },
                { label: "Metadata hash", value: shortHash(metadataHash) },
                { label: "Receipt type", value: RECEIPT_TYPE_LABELS[editType] },
                { label: "Gas token", value: "POT (Portaldot native token)" },
                { label: "Network", value: getAdapter().networkName },
                { label: "Estimated gas", value: gasEstimate },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, padding: "8px 0", borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>{label}</div>
                  <div style={{ fontSize: "0.875rem", fontFamily: label.includes("hash") ? "var(--font-mono)" : undefined }}>{value}</div>
                </div>
              ))}
              <div style={{ marginTop: 12, fontSize: "0.75rem", color: "var(--color-text-secondary)", lineHeight: 1.5 }}>
                The title, public summary, tools and review flags are used to compute the metadata hash but are not stored as plaintext on-chain.
              </div>
            </div>

            <div className="card" style={{ marginBottom: 24, background: "rgba(239,68,68,0.04)", borderColor: "rgba(239,68,68,0.2)" }}>
              <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: 12, color: "#f87171" }}>
                This transaction will NOT
              </div>
              {[
                "Upload your original file to the blockchain",
                "Prove legal authorship",
                "Detect whether the file is fake",
                "Reveal private file contents",
                "Guarantee authenticity beyond registered origin",
              ].map((item) => (
                <div key={item} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "4px 0", fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>
                  <span style={{ color: "#f87171", flexShrink: 0 }}>✗</span> {item}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-secondary" onClick={() => setStep("review")}>
                <ArrowLeft size={16} /> Back
              </button>
              <button className="btn-primary" onClick={handleCreateReceipt} disabled={isCreating} style={{ flex: 1 }}>
                {isCreating ? (
                  <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Creating receipt…</>
                ) : (
                  <>Create receipt on Portaldot <CheckCircle size={16} /></>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP: success */}
        {step === "success" && (
          <div className="step-enter" style={{ textAlign: "center" }}>
            <div style={{ width: 64, height: 64, background: "rgba(16,185,129,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
              <CheckCircle size={32} color="var(--color-success)" />
            </div>
            <h1 style={{ fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>Receipt created!</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9375rem", marginBottom: 32 }}>
              Your provenance receipt is anchored on Portaldot.
            </p>

            <div className="card" style={{ textAlign: "left", marginBottom: 24 }}>
              {[
                { label: "Receipt ID", value: receiptId, mono: true },
                { label: "Tx hash", value: shortHash(txHash, 12), mono: true },
                { label: "Network", value: getAdapter().networkName },
                { label: "Content hash", value: shortHash(contentHash), mono: true },
                { label: "Status", value: "Confirmed" },
              ].map(({ label, value, mono }) => (
                <div key={label} style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 12, padding: "10px 0", borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>{label}</div>
                  <div style={{ fontSize: "0.875rem", fontFamily: mono ? "var(--font-mono)" : undefined }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href={`/receipt/${receiptId}`} className="btn-primary">
                View Public Receipt <ExternalLink size={16} />
              </Link>
              <Link href="/verify" className="btn-secondary">
                Verify a File
              </Link>
              <button className="btn-secondary" onClick={() => {
                setStep("upload"); setFile(null); setContentHash(""); setUserContext("");
                setPlan(null); setReceiptId(""); setTxHash("");
              }}>
                Create Another
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        select.input { appearance: auto; }
      `}</style>
    </div>
  );
}
