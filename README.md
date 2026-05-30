# OriginPort AI

> **AI-powered provenance workflow for verifiable digital work on Portaldot.**

[![Track](https://img.shields.io/badge/Track-AI--Powered%20Onchain%20Workflows-7c5cfc)](https://portaldot.io)
[![Network](https://img.shields.io/badge/Network-Portaldot-orange)](https://portaldot.io)
[![Gas](https://img.shields.io/badge/Gas-POT-orange)](https://portaldot.io)
[![Contract](https://img.shields.io/badge/Contract-ink!%20%2F%20Substrate-red)](https://use.ink)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## One-Liner

OriginPort AI is an AI-powered workflow assistant that helps users turn files, AI-assisted work, and agent-session logs into explainable onchain provenance receipts on Portaldot — using POT as gas.

---

## The Problem

In the AI era, files, reports, designs, code, and agent logs are created and modified rapidly. Non-technical users don't know:

- What type of onchain proof they need
- Which metadata matters
- What will actually be registered on the blockchain
- Whether they should disclose AI usage
- How to explain a proof to a client or auditor
- How to verify a receipt without technical knowledge

Registering a verifiable proof onchain normally requires understanding: hashing, metadata schemas, wallets, contracts, gas, and verification. That's a high barrier.

---

## The Solution

**OriginPort AI turns this into a guided, AI-assisted workflow.**

```
Upload → AI Analysis → Explainable Receipt Plan → User Review → Portaldot Transaction → Public Verification
```

The user uploads a file and adds short context. The AI classifies the artifact, recommends a receipt type, generates an explainable metadata summary, and previews the Portaldot transaction in plain English — before anything hits the chain.

After user review, the app registers content hash + metadata hash in an **ink! smart contract on Portaldot**, using **POT as gas**. Anyone can then verify the receipt by re-uploading the file.

---

## What the AI Does

| | Does |
|---|---|
| ✓ | Classify the artifact (AI-assisted, human-reviewed, agent session, document, code) |
| ✓ | Recommend receipt type with reasoning |
| ✓ | Generate a plain-English public summary |
| ✓ | Flag AI-assistance and human-review metadata |
| ✓ | Explain exactly what will be registered on Portaldot |
| ✓ | Explain verification results in plain language |

| | Does NOT |
|---|---|
| ✗ | Guarantee legal authorship |
| ✗ | Detect whether content is fake |
| ✗ | Upload or store the original file |
| ✗ | Reveal file contents on-chain |
| ✗ | Replace legal or IP counsel |

The AI improves **usability and accessibility** of the onchain workflow — it does not make claims beyond what cryptographic proofs can deliver.

---

## Why Portaldot

- Portaldot is a Substrate-based, Rust-first, ink!-native blockchain — exactly the right environment for a minimal, gas-efficient proof registry.
- The `OriginReceiptRegistry` contract is purpose-built for Portaldot's native architecture.
- POT is used as gas, making every receipt a genuine Portaldot transaction.
- The contract is deployed on Portaldot Testnet and fully open-source.

---

## How POT Gas Works

Every `create_receipt()` call is a Portaldot transaction. The caller pays gas in **POT**, Portaldot's native token. The app estimates the gas cost before confirmation and shows it in the Transaction Preview screen. In demo mode, the gas estimate is `0.0023 POT` (mock value — actual cost comes from the chain in live mode).

---

## Smart Contract: OriginReceiptRegistry

**Location:** `contracts/origin_receipt_registry/src/lib.rs`  
**Language:** Rust / ink! 5.0  
**License:** MIT

### Struct

```rust
pub struct OriginReceipt {
    pub id: u64,
    pub content_hash: String,   // SHA-256 of file content
    pub metadata_hash: String,  // SHA-256 of canonical metadata JSON
    pub receipt_type: ReceiptType,
    pub issuer: AccountId,
    pub created_at: Timestamp,
}
```

### Receipt Types

```rust
pub enum ReceiptType {
    AiAssistedWork,
    HumanReviewedDelivery,
    AgentSession,
    DocumentProof,
    CodeOrReport,
}
```

### Functions

| Function | Description |
|---|---|
| `create_receipt(content_hash, metadata_hash, receipt_type)` | Register a new receipt; returns receipt ID |
| `get_receipt(id)` | Retrieve receipt by ID |
| `verify_by_content_hash(hash)` | Find receipt by file hash |
| `verify_by_metadata_hash(hash)` | Find receipt by metadata hash |
| `receipt_count()` | Total receipts registered |
| `is_hash_registered(hash)` | Check if hash already registered |

### Rules

- Empty hashes → rejected
- Duplicate content hash → rejected
- No admin keys, no upgrades — fully decentralized
- Event emitted on every receipt creation for off-chain indexing

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js Frontend                         │
│                                                             │
│  / (home)  ·  /create  ·  /verify  ·  /receipt/[id]  ·  /demo │
│                                                             │
│  ┌─────────────────┐  ┌──────────────────────────────────┐  │
│  │   Hash Layer    │  │         AI Layer                 │  │
│  │                 │  │                                  │  │
│  │ SubtleCrypto    │  │ generateReceiptPlan()            │  │
│  │ SHA-256         │  │ classifyArtifact()               │  │
│  │ (browser-only)  │  │ explainTransaction()             │  │
│  │ File never      │  │ explainVerificationResult()      │  │
│  │ leaves browser  │  │                                  │  │
│  └─────────────────┘  │ → Real AI: /api/ai route         │  │
│                       │ → Fallback: deterministic rules  │  │
│                       └──────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              portaldotAdapter.ts                     │   │
│  │                                                      │   │
│  │  connectWallet()  createReceipt()  getReceipt()      │   │
│  │  verifyByContentHash()  estimateGas()                │   │
│  │                                                      │   │
│  │  → Live mode: @polkadot/api + ContractPromise        │   │
│  │  → Mock mode: in-memory store (demo fallback)        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                    POT gas (Portaldot native)
                              │
┌─────────────────────────────────────────────────────────────┐
│              Portaldot Blockchain (Substrate / ink!)         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │          OriginReceiptRegistry (ink! contract)      │   │
│  │                                                     │   │
│  │  create_receipt(content_hash, metadata_hash, type)  │   │
│  │  verify_by_content_hash(hash) → Option<OriginReceipt│   │
│  │  get_receipt(id) → Option<OriginReceipt>            │   │
│  │  event: OriginReceiptCreated                        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Repository Structure

```
originport-ai/
├── apps/
│   └── web/                    # Next.js frontend
│       ├── app/
│       │   ├── page.tsx        # Homepage
│       │   ├── create/         # Multi-step receipt creation
│       │   ├── verify/         # Verification page
│       │   ├── receipt/[id]/   # Public receipt page
│       │   ├── demo/           # Demo workflow
│       │   └── api/ai/         # AI plan generation route
│       ├── lib/
│       │   ├── types.ts        # Shared TypeScript types
│       │   ├── hash.ts         # SHA-256 (browser SubtleCrypto)
│       │   ├── portaldotAdapter.ts  # Blockchain integration layer
│       │   └── aiReceiptPlanner.ts  # AI plan generation
│       └── .env.example
├── contracts/
│   └── origin_receipt_registry/
│       ├── Cargo.toml
│       └── src/lib.rs          # ink! smart contract (MIT)
├── scripts/
│   └── deploy.sh               # Portaldot deployment script
├── docs/
│   ├── originport-ai-receipt-schema.md
│   └── architecture.md
├── .env.example
├── demo-script.md
└── README.md
```

---

## Running Locally

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### 1. Clone and install

```bash
git clone https://github.com/your-org/originport-ai
cd originport-ai/apps/web
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Leave NEXT_PUBLIC_PORTALDOT_RPC=mock for demo mode (no blockchain needed)
# Optionally add AI_API_KEY for real AI receipt plans
```

### 3. Run

```bash
npm run dev
# Open http://localhost:3000
```

That's it. The app runs fully in demo mode — no wallet, no blockchain, no API key required.

---

## Configuring AI Provider (Optional)

The app uses deterministic local rules by default (no API key needed). To enable real AI:

```env
AI_PROVIDER=anthropic
AI_API_KEY=your_anthropic_key
```

The deterministic fallback is production-quality for demo purposes:
- Context containing "AI", "ChatGPT", "Cursor" → `AI_ASSISTED_WORK`
- Context containing "agent", ".json log" → `AGENT_SESSION`
- Context containing "client", "delivery" → `HUMAN_REVIEWED_DELIVERY`
- Code files → `CODE_OR_REPORT`
- Default → `DOCUMENT_PROOF`

---

## Configuring Portaldot (Live Mode)

```env
NEXT_PUBLIC_PORTALDOT_RPC=ws://127.0.0.1:9944
NEXT_PUBLIC_CONTRACT_ADDRESS=<your_deployed_contract_address>
NEXT_PUBLIC_NETWORK_NAME=Portaldot Local
```

The live adapter uses `@polkadot/api`, `@polkadot/api-contract`, and a
Polkadot-compatible browser extension. Start with an ink! 5 compatible local
node, such as `substrate-contracts-node >= 0.42.0`, and deploy the contract
before pointing the app at a Portaldot RPC with a compatible Contracts pallet.

---

## Deploying the Contract

### Prerequisites

```bash
cargo install cargo-contract
```

For local ink! 5 validation, run
[`substrate-contracts-node >= 0.42.0`](https://github.com/paritytech/substrate-contracts-node/releases/tag/v0.42.0):

```bash
./substrate-contracts-node --dev --tmp --rpc-port 9944
```

The legacy `portaldot_dev` binary currently documented by Portaldot does not
accept ink! 5 contracts. Final Portaldot deployment requires a compatible RPC
endpoint from the network team.

### Build and deploy locally

```bash
chmod +x scripts/deploy.sh
PORTALDOT_RPC=ws://127.0.0.1:9944 PORTALDOT_SURI="//Alice" ./scripts/deploy.sh
```

Or manually:

```bash
cd contracts/origin_receipt_registry
cargo contract build --release
cargo contract instantiate --constructor new \
  --suri //YourWallet \
  --url ws://127.0.0.1:9944 \
  --execute
```

Copy the generated ABI after rebuilding the contract:

```bash
cp contracts/origin_receipt_registry/target/ink/origin_receipt_registry.json \
  apps/web/lib/contracts/origin_receipt_registry.json
```

Then configure `apps/web/.env.local` with the contract address printed by the
deploy script and restart the frontend.

---

## Demo Script

Full step-by-step walkthrough: see [demo-script.md](demo-script.md)

Or just open `/demo` in the running app for an automated demo.

### Seed receipt (always available in demo mode)

When running locally, a seed receipt is pre-loaded so you can immediately inspect a public receipt page without running the full workflow:

```
/receipt/000001
```

This demonstrates the public receipt page, cryptographic fingerprints, AI disclosure badges, and the verify flow.

---

## Live Onchain Evidence

> *(Fill in after deployment to Portaldot testnet)*

| Field | Value |
|---|---|
| Network | Portaldot Testnet |
| Gas token | POT |
| Contract | OriginReceiptRegistry |
| Contract address | *(after deployment)* |
| Example tx | *(after deployment)* |
| Example receipt ID | *(after deployment)* |
| Contract source | `contracts/origin_receipt_registry/src/lib.rs` |

---

## Metadata Schema

See `docs/originport-ai-receipt-schema.md` for the full schema.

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
  "publicSummary": "...",
  "issuerWallet": "SS58_ADDRESS",
  "createdAt": "ISO_DATE"
}
```

---

## Why OriginPort AI Fits AI-Powered Onchain Workflows

OriginPort AI is not a generic proof registry. AI is used to guide users through a real Portaldot onchain workflow:

1. **Understand** the artifact and user context
2. **Recommend** the right receipt type
3. **Generate** explainable provenance metadata
4. **Preview** the Portaldot transaction in plain English
5. **Let the user review and confirm**
6. **Execute** the receipt creation onchain using POT as gas
7. **Explain** verification results to non-technical users

The AI reduces complexity and improves usability. The Portaldot contract provides the verifiable execution layer.

---

## Known Limitations

- **Mock mode**: In demo mode, receipts are stored in browser memory and reset on page reload. Live mode requires a deployed contract.
- **No wallet integration yet**: Demo uses a placeholder wallet address. Live mode requires @polkadot/extension-dapp integration (adapter documented).
- **No IPFS/permanent metadata**: Metadata stays in browser. A production version would optionally publish to IPFS.
- **Sequential hash scan**: `verify_by_metadata_hash()` scans all receipts — fine for hackathon scale, would need an index for production.

---

## Roadmap Post-Hackathon

- Full wallet integration via @polkadot/extension-dapp
- IPFS metadata pinning (optional, user-controlled)
- Batch receipts for agent workflow logs
- Portaldot explorer plugin for receipt display
- API for programmatic receipt creation (CI/CD integration)
- Verifiable credentials export (W3C VC format)

---

## License

MIT — See [LICENSE](LICENSE)

Contract: `contracts/origin_receipt_registry/src/lib.rs` (MIT)

---

*Built for Portaldot Mini Hackathon Online Season 1 — AI-Powered Onchain Workflows track*  
*May 2026*
