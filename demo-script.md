# OriginPort AI — Demo Script (3 Minutes)

This script guides a live demo of OriginPort AI for judges.

---

## Setup Before Demo

1. Open `http://localhost:3000` in a clean browser window.
2. Have a sample file ready (any PDF, HTML, or text file works — or use the built-in demo).
3. The app runs in **Demo Mode** by default — no wallet or blockchain setup needed.
4. **Shortcut:** Navigate directly to `http://localhost:3000/receipt/000001` to see a pre-loaded public receipt page without running the full workflow.

---

## Demo Walkthrough

### 0:00–0:20 — Problem (narrate while showing homepage)

> "AI makes digital work easier to create — but harder to explain, verify, and trust.
> Freelancers, creators, and agencies need a way to prove what they built, when, and with what tools.
> But registering a cryptographic proof on a blockchain is technically complex for most people."

**Show:** Homepage — scroll to "How it works" section.

---

### 0:20–0:40 — Solution intro

> "OriginPort AI solves this by combining AI guidance with Portaldot's onchain execution.
> The AI understands your context, classifies your artifact, and prepares the transaction.
> You review, confirm — and your provenance receipt is anchored on Portaldot using POT as gas."

**Click:** "Try the Demo" button → navigate to `/demo`.

---

### 0:40–1:00 — Upload & hash

> "We have a sample file: an AI-assisted landing page delivery. The user adds context about the work."

**Show:** Demo page with pre-loaded file and context.

**Click:** "Start Demo Workflow"

> "SHA-256 of the file is computed locally in the browser — the original file never leaves the device."

**Show:** Content hash appearing on screen.

---

### 1:00–1:30 — AI Receipt Plan

**Click:** "Generate AI Receipt Plan"

> "The AI analyzes the filename and context. It classifies this as 'AI-Assisted Work', identifies that ChatGPT and Cursor were used, marks it as human-reviewed, and generates a plain-English public summary."

**Show:** Receipt Plan card appearing.

> "The AI also explains exactly what will happen on-chain — and what won't."

**Point to:** Plain-English Explanation section.

---

### 1:30–2:00 — Transaction Preview

**Click:** "Preview & Submit Transaction"

> "Before anything hits the chain, we show a transaction preview. This will register two cryptographic fingerprints: the content hash and the metadata hash. It will NOT upload the file. It will NOT prove legal authorship."

**Show:** Transaction Preview with "WILL" and "WILL NOT" sections.

> "Gas is paid in POT — Portaldot's native token."

---

### 2:00–2:30 — Onchain execution

**Click:** "Create receipt on Portaldot" (or the demo's auto-submit)

> "The receipt is now being anchored on Portaldot."

**Show:** Loading state → success screen.

> "We have a receipt ID and a transaction hash. Let's open the public receipt page."

**Click:** "View Public Receipt"

---

### 2:30–2:50 — Public receipt & verification

**Show:** `/receipt/[id]` page with all fields.

> "Anyone can access this URL. It shows the receipt type, AI disclosure, content hash, metadata hash, issuer wallet, and timestamp."

**Navigate to:** `/verify`

> "Now let's verify. We re-upload the original file — the app computes the hash locally and compares it against the registered receipt."

**Drop file into verify page → Click "Verify on Portaldot"**

**Show:** "Match confirmed" result with AI explanation.

---

### 2:50–3:00 — Closing

> "OriginPort AI is one complete workflow loop: AI explains and prepares, the user confirms, Portaldot executes, anyone verifies.
> The AI makes the workflow accessible. The Portaldot contract makes it trustworthy.
> Built for the AI-Powered Onchain Workflows track. Thank you."

---

## Fallback Points

| If | Then |
|---|---|
| Network issue | Demo mode works offline — all state is in-memory |
| AI API unavailable | Deterministic fallback runs locally — demo still works |
| Blockchain unavailable | Mock adapter provides full workflow with fake tx hashes |
| Wallet not connected | Demo uses a placeholder wallet address |

---

## Key Points to Emphasize to Judges

1. **AI is not a label** — it actively classifies, explains, and structures the workflow
2. **POT gas** — every receipt is a real Portaldot transaction
3. **File privacy** — SHA-256 computed in browser, file never uploaded
4. **ink! contract** — open source, minimal, gas-efficient, Portaldot-native
5. **Complete loop** — create → verify → public receipt in under 2 minutes
6. **Market opportunity** — every freelancer, creator, and AI-powered agency needs this
