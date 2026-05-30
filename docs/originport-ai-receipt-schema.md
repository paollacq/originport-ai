# OriginPort AI Receipt Metadata Schema

Version: `originport.ai.receipt.v1`

## Overview

The metadata schema defines what is hashed and how. The canonical JSON of this object is SHA-256 hashed to produce `metadataHash`, which is then registered onchain alongside `contentHash`.

**Important:** Only the hash of this metadata is registered on Portaldot. The full metadata JSON stays in the browser (or can be optionally published to IPFS by the user).

---

## Schema

```json
{
  "schema": "originport.ai.receipt.v1",
  "title": "AI-assisted landing page delivery",
  "receiptType": "AI_ASSISTED_WORK",
  "contentHash": "0x...",
  "metadataHash": "0x...",
  "aiAssisted": true,
  "toolsUsed": ["ChatGPT", "Cursor"],
  "humanReviewed": true,
  "publicSummary": "A client-facing landing page delivery declared as AI-assisted and human-reviewed.",
  "artifactCategory": "ai_delivery",
  "riskLevel": "low",
  "issuerWallet": "SS58_ADDRESS",
  "createdAt": "2026-05-30T10:00:00.000Z"
}
```

---

## Field Descriptions

| Field | Type | Description |
|---|---|---|
| `schema` | string | Schema identifier (always `"originport.ai.receipt.v1"`) |
| `title` | string | Short descriptive title (max 100 chars) |
| `receiptType` | enum | One of: `AI_ASSISTED_WORK`, `HUMAN_REVIEWED_DELIVERY`, `AGENT_SESSION`, `DOCUMENT_PROOF`, `CODE_OR_REPORT` |
| `contentHash` | string | SHA-256 of file content, `0x`-prefixed hex |
| `metadataHash` | string | SHA-256 of the canonical metadata JSON (this field is empty during hash computation, filled after) |
| `aiAssisted` | boolean | Whether AI tools were used in creating the artifact |
| `toolsUsed` | string[] | List of AI tools used (e.g., `["ChatGPT", "Cursor"]`) |
| `humanReviewed` | boolean | Whether a human reviewed and approved the output |
| `publicSummary` | string | Public-facing description (1-3 sentences) |
| `artifactCategory` | string | Internal category: `ai_delivery`, `client_delivery`, `agent_log`, `document`, `code_artifact` |
| `riskLevel` | string | `low`, `medium`, or `high` (AI-assigned) |
| `issuerWallet` | string | SS58-encoded wallet address of the registrant |
| `createdAt` | string | ISO 8601 timestamp |

---

## Canonicalization

Keys are sorted alphabetically before SHA-256 hashing to ensure deterministic output:

```typescript
function canonicalizeMetadata(metadata: Record<string, unknown>): string {
  const sorted = Object.keys(metadata).sort().reduce((acc, key) => {
    acc[key] = metadata[key];
    return acc;
  }, {} as Record<string, unknown>);
  return JSON.stringify(sorted);
}
```

---

## Privacy

This metadata schema is designed to minimize what is stored on-chain:

- **On-chain:** `contentHash`, `metadataHash`, `receiptType`, `issuerWallet`, `createdAt`
- **Off-chain (browser only by default):** The full metadata JSON
- **Never stored anywhere:** The original file

Users may optionally publish the full metadata JSON to IPFS for public verifiability (not implemented in MVP).
