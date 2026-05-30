/**
 * aiReceiptPlanner.ts
 *
 * Generates an AI Receipt Plan for a given file and user context.
 *
 * Supports two modes:
 *   1. Real AI mode — calls the Anthropic API via /api/ai route
 *   2. Deterministic demo mode — local rule-based fallback (no API key needed)
 *
 * The mode is selected automatically based on the AI_API_KEY env variable.
 */

import { AIReceiptPlan, ReceiptType } from "./types";

export async function generateReceiptPlan(
  fileName: string,
  fileSize: number,
  userContext: string
): Promise<AIReceiptPlan> {
  // Try real AI first via API route
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName, fileSize, userContext }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.plan) return data.plan;
    }
  } catch {
    // Fall through to deterministic mode
  }

  // Deterministic demo mode
  return deterministic(fileName, userContext);
}

function deterministic(fileName: string, context: string): AIReceiptPlan {
  const ctx = context.toLowerCase();
  const name = fileName.toLowerCase();

  // Classify by context keywords
  let receiptType: ReceiptType = "DOCUMENT_PROOF";

  const aiKeywords = ["ai", "chatgpt", "gpt", "claude", "midjourney", "cursor", "copilot", "llm", "generated", "artificial", "machine learning"];
  const agentKeywords = ["agent", "workflow", "automation", "bot", "pipeline", "session", "log", "trace"];
  const deliveryKeywords = ["client", "delivery", "freelance", "invoice", "contract", "project", "customer", "submit"];
  const codeKeywords = ["code", "script", "report", "analysis", "data", ".py", ".js", ".ts", ".rs", "function"];

  const hasAI = aiKeywords.some((k) => ctx.includes(k));
  const hasAgent = agentKeywords.some((k) => ctx.includes(k) || name.includes(k));
  const hasDelivery = deliveryKeywords.some((k) => ctx.includes(k));
  const hasCode = codeKeywords.some((k) => ctx.includes(k) || name.includes(k));

  if (hasAgent && (name.endsWith(".json") || name.endsWith(".log"))) {
    receiptType = "AGENT_SESSION";
  } else if (hasAI && hasDelivery) {
    receiptType = "HUMAN_REVIEWED_DELIVERY";
  } else if (hasAI) {
    receiptType = "AI_ASSISTED_WORK";
  } else if (hasCode) {
    receiptType = "CODE_OR_REPORT";
  } else if (hasDelivery) {
    receiptType = "HUMAN_REVIEWED_DELIVERY";
  }

  const toolsUsed = extractTools(ctx);
  const aiAssisted = hasAI || receiptType === "AI_ASSISTED_WORK" || receiptType === "AGENT_SESSION";
  const humanReviewed = hasDelivery || (!hasAgent && aiAssisted);

  const summaries: Record<ReceiptType, string> = {
    AI_ASSISTED_WORK: `An AI-assisted work artifact${toolsUsed.length ? " created with " + toolsUsed.join(", ") : ""}. Registered as an onchain provenance receipt to establish origin and timestamp.`,
    HUMAN_REVIEWED_DELIVERY: `A client delivery declared as ${aiAssisted ? "AI-assisted and " : ""}human-reviewed. Registered on Portaldot to provide verifiable proof of delivery.`,
    AGENT_SESSION: `An agent session log or automation trace. Registered on Portaldot to provide an immutable record of the workflow execution.`,
    DOCUMENT_PROOF: `A document registered on Portaldot to establish origin, integrity and timestamp. Content hash anchored on-chain for future verification.`,
    CODE_OR_REPORT: `A code artifact or report registered on Portaldot. The content hash provides cryptographic proof of integrity at the time of registration.`,
  };

  const titles: Record<ReceiptType, string> = {
    AI_ASSISTED_WORK: inferTitle(fileName, "AI-assisted work"),
    HUMAN_REVIEWED_DELIVERY: inferTitle(fileName, "Reviewed delivery"),
    AGENT_SESSION: inferTitle(fileName, "Agent session log"),
    DOCUMENT_PROOF: inferTitle(fileName, "Document proof"),
    CODE_OR_REPORT: inferTitle(fileName, "Code / report artifact"),
  };

  return {
    title: titles[receiptType],
    receiptType,
    publicSummary: summaries[receiptType],
    aiAssisted,
    toolsUsed,
    humanReviewed,
    riskLevel: "low",
    privacyNote:
      "Only cryptographic hashes and minimal metadata are registered on-chain. The original file stays in your browser and is never uploaded.",
    plainEnglishExplanation:
      `OriginPort AI will register two fingerprints on Portaldot: a hash of your file content, and a hash of the receipt metadata. ` +
      `Neither the file nor the metadata is stored on-chain — only the hashes. ` +
      `This proves the file existed in this exact form at the time of registration, without revealing its content.`,
    artifactCategory: inferArtifactCategory(receiptType),
  };
}

function inferTitle(fileName: string, fallback: string): string {
  const base = fileName.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
  if (base.length > 3 && base.length < 60) {
    return base.charAt(0).toUpperCase() + base.slice(1);
  }
  return fallback;
}

function extractTools(ctx: string): string[] {
  const knownTools = [
    "ChatGPT",
    "GPT-4",
    "GPT-3",
    "Claude",
    "Midjourney",
    "Cursor",
    "Copilot",
    "Stable Diffusion",
    "DALL-E",
    "Gemini",
    "LangChain",
    "AutoGPT",
    "n8n",
    "Make",
    "Zapier",
  ];
  return knownTools.filter((t) => ctx.toLowerCase().includes(t.toLowerCase()));
}

function inferArtifactCategory(type: ReceiptType): string {
  const map: Record<ReceiptType, string> = {
    AI_ASSISTED_WORK: "ai_delivery",
    HUMAN_REVIEWED_DELIVERY: "client_delivery",
    AGENT_SESSION: "agent_log",
    DOCUMENT_PROOF: "document",
    CODE_OR_REPORT: "code_artifact",
  };
  return map[type];
}
