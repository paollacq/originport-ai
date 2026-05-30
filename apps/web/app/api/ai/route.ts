import { NextRequest, NextResponse } from "next/server";
import { AIReceiptPlan } from "@/lib/types";

export async function POST(req: NextRequest) {
  const { fileName, fileSize, userContext } = await req.json();

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "No AI_API_KEY configured" }, { status: 503 });
  }

  const prompt = `You are OriginPort AI, a workflow assistant that helps users create verifiable onchain provenance receipts on Portaldot.

A user has uploaded a file and provided context. Analyze and return a structured Receipt Plan.

File name: ${fileName}
File size: ${fileSize} bytes
User context: "${userContext}"

Return ONLY valid JSON (no markdown, no backticks) with this exact structure:
{
  "title": "short descriptive title (max 60 chars)",
  "receiptType": one of: "AI_ASSISTED_WORK" | "HUMAN_REVIEWED_DELIVERY" | "AGENT_SESSION" | "DOCUMENT_PROOF" | "CODE_OR_REPORT",
  "publicSummary": "2-3 sentence public description of the artifact",
  "aiAssisted": true or false,
  "toolsUsed": ["tool1", "tool2"] or [],
  "humanReviewed": true or false,
  "riskLevel": "low" | "medium" | "high",
  "privacyNote": "what stays private",
  "plainEnglishExplanation": "what will happen onchain in plain English",
  "artifactCategory": "ai_delivery" | "client_delivery" | "agent_log" | "document" | "code_artifact"
}

Rules:
- Be honest. Never claim legal authorship.
- Only mark aiAssisted=true if context clearly indicates AI was used.
- Keep title concise and descriptive.
- privacyNote must mention that only hashes are registered onchain.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 512,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) throw new Error(`AI API error: ${res.status}`);

    const data = await res.json();
    const text = data.content?.[0]?.text ?? "";

    // Strip any potential markdown fences
    const clean = text.replace(/```json\n?|```\n?/g, "").trim();
    const plan: AIReceiptPlan = JSON.parse(clean);

    return NextResponse.json({ plan, mode: "real_ai" });
  } catch (err) {
    console.error("AI API failed:", err);
    return NextResponse.json({ error: "AI API failed" }, { status: 500 });
  }
}
