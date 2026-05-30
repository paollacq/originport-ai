# OriginPort AI — Hackathon Submission

---

## Submission Checklist (DoraHacks / Portaldot)

### Required deliverables

- [x] Built on Portaldot (ink! contract, Substrate-native)
- [ ] Uses POT as gas in live mode — requires contract deployment and an on-chain validation transaction
- [x] Runnable MVP (`npm run dev` → full workflow in browser)
- [x] Demo-ready (automated demo at `/demo`, seed receipt at `/receipt/000001`)
- [x] Core contracts open source — MIT (`contracts/origin_receipt_registry/src/lib.rs`)
- [x] GitHub repository
- [x] README with setup instructions
- [ ] Demo video — record using [demo-script.md](demo-script.md)
- [x] Contract deployed and validated on an ink! 5 compatible local node
- [ ] Contract deployed to Portaldot — pending a compatible public RPC endpoint
- [ ] Fill "Live Onchain Evidence" in README after deployment

### Track: AI-Powered Onchain Workflows

- [x] Real workflow improved by AI — not just a label
- [x] Clear product logic and bounded scope
- [x] Runnable MVP with useful demo
- [x] Honest AI integration — explicit "does / does NOT" disclosure
- [ ] Onchain execution on Portaldot with POT as gas — live adapter implemented; deployment and validation pending

---

## 60-Second Pitch

AI is making digital work faster — but harder to verify and trust.

OriginPort AI fixes that. It's an AI-powered provenance workflow on Portaldot.

Upload a file. Add a short context note. The AI classifies your artifact,
recommends a receipt type, generates a plain-English public summary, and
previews the Portaldot transaction before you sign — including gas cost in POT.

In live mode, confirm and two cryptographic fingerprints are anchored in an
open-source ink! contract on Portaldot. Your file never leaves the browser.
Anyone can then verify it by re-uploading the original file. The public demo
uses simulated transactions so evaluators can inspect the workflow without a
wallet or POT.

AI explains and prepares. Portaldot executes and stores. Anyone verifies.

Every freelancer, creative agency, and AI-powered team needs proof of their
work. OriginPort AI makes it accessible — one guided workflow at a time.

---

## Short Description (≤280 chars — for submission form)

An AI-powered workflow for creating provenance receipts. Upload a file → AI
generates a receipt plan → live mode anchors hashes in an ink! contract using
POT as gas → anyone verifies by re-uploading the file. Includes a wallet-free
demo mode.

---

## Long Description (for submission form)

OriginPort AI turns the complex task of onchain provenance into a guided,
AI-powered workflow on Portaldot.

**The problem:** Creating a cryptographic proof onchain requires understanding
hashes, metadata schemas, wallets, contracts, gas, and verification. For most
creators and agencies, that barrier is too high.

**The workflow:**

1. The user uploads any file. SHA-256 is computed locally in the browser via
   Web Crypto API — the file never leaves the device.

2. The user adds short context: "This is an AI-assisted client delivery I
   built with ChatGPT and Cursor."

3. The AI classifies the artifact, recommends a receipt type (AI-Assisted
   Work, Human-Reviewed Delivery, Agent Session, Document Proof, or
   Code/Report), generates a plain-English public summary, flags AI and
   human-review metadata, and explains in plain language what will — and will
   not — be registered on Portaldot.

4. The user reviews and edits. The app shows a Transaction Preview: what will
   be stored, what won't, and the estimated gas cost in POT.

5. In live mode, on confirmation, the app computes a metadata hash and calls
   the OriginReceiptRegistry ink! contract on Portaldot, anchoring the content
   hash and metadata hash. POT is used as gas. In demo mode this transaction
   is explicitly simulated.

6. A public receipt page is generated. Anyone can verify the file by
   re-uploading it — the app computes the hash locally and compares against
   the on-chain record. The AI explains the result in plain language.

**Why it fits the track:** AI is used to reduce complexity and improve
execution of a real Portaldot workflow — not as a buzzword label. AI lowers
the barrier to onchain participation. The Portaldot contract provides the
immutable execution layer.

**Tech stack:** Next.js + TypeScript (frontend), ink! 5.0 (smart contract),
SHA-256 via browser SubtleCrypto API, Portaldot/Substrate for execution.

**Open source:** MIT license. The ink! contract, all hashing logic, the AI
planner, and the Portaldot adapter are fully open source.

**Demo-ready without setup:** Runs in mock mode — no wallet, no blockchain,
no API key needed for evaluation. The `/demo` page automates the full
workflow. `/receipt/000001` shows a pre-loaded public receipt.

---

## Video Script (3 Minutes)

See [demo-script.md](demo-script.md)

---

## Links

| | |
|---|---|
| GitHub | `https://github.com/YOUR_USERNAME/originport-ai` |
| Live Demo | `https://originport-ai.vercel.app` *(after deploy)* |
| Demo video | *(link after recording)* |
| Contract source | `contracts/origin_receipt_registry/src/lib.rs` |
| Contract address | *(fill after Portaldot testnet deployment)* |
| Seed receipt | `/receipt/000001` *(available locally)* |

---

## Judging Criteria Self-Assessment

| Criterion | Score | Evidence |
|---|---|---|
| Portaldot Native Deployment | Pending | ink! contract and live adapter implemented; deployment evidence pending |
| Demo Completion | ✓ | Full workflow at `/demo`, seed receipt at `/receipt/000001` |
| Application Value | ✓ | Addressable market: freelancers, agencies, AI-powered teams |
| Presentation Quality | ✓ | Demo script, clear flow, AI honesty section |
