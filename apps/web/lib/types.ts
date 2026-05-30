export type ReceiptType =
  | "AI_ASSISTED_WORK"
  | "HUMAN_REVIEWED_DELIVERY"
  | "AGENT_SESSION"
  | "DOCUMENT_PROOF"
  | "CODE_OR_REPORT";

export const RECEIPT_TYPE_LABELS: Record<ReceiptType, string> = {
  AI_ASSISTED_WORK: "AI-Assisted Work",
  HUMAN_REVIEWED_DELIVERY: "Human-Reviewed Delivery",
  AGENT_SESSION: "Agent Session",
  DOCUMENT_PROOF: "Document Proof",
  CODE_OR_REPORT: "Code / Report",
};

export const RECEIPT_TYPE_COLORS: Record<ReceiptType, string> = {
  AI_ASSISTED_WORK: "bg-violet-100 text-violet-800 border-violet-200",
  HUMAN_REVIEWED_DELIVERY: "bg-emerald-100 text-emerald-800 border-emerald-200",
  AGENT_SESSION: "bg-cyan-100 text-cyan-800 border-cyan-200",
  DOCUMENT_PROOF: "bg-amber-100 text-amber-800 border-amber-200",
  CODE_OR_REPORT: "bg-slate-100 text-slate-800 border-slate-200",
};

export interface AIReceiptPlan {
  title: string;
  receiptType: ReceiptType;
  publicSummary: string;
  aiAssisted: boolean;
  toolsUsed: string[];
  humanReviewed: boolean;
  riskLevel: "low" | "medium" | "high";
  privacyNote: string;
  plainEnglishExplanation: string;
  artifactCategory: string;
}

export interface OriginReceipt {
  id: string;
  contentHash: string;
  metadataHash: string;
  receiptType: ReceiptType;
  title: string;
  publicSummary: string;
  aiAssisted: boolean;
  toolsUsed: string[];
  humanReviewed: boolean;
  issuerWallet: string;
  createdAt: string;
  txHash?: string;
  blockNumber?: number;
  network: string;
  status: "pending" | "confirmed" | "mock";
  publicMetadataAvailable: boolean;
}

export interface MetadataSchema {
  schema: string;
  title: string;
  receiptType: ReceiptType;
  contentHash: string;
  metadataHash: string;
  aiAssisted: boolean;
  toolsUsed: string[];
  humanReviewed: boolean;
  publicSummary: string;
  artifactCategory: string;
  riskLevel: string;
  issuerWallet: string;
  createdAt: string;
}

export type CreateStep =
  | "upload"
  | "context"
  | "ai-plan"
  | "review"
  | "tx-preview"
  | "success";
