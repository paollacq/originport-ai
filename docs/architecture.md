# OriginPort AI — Architecture

## System Overview

OriginPort AI consists of three layers:

1. **Frontend** (Next.js) — UI, hash computation, AI orchestration
2. **AI Layer** — Receipt plan generation (real AI or deterministic fallback)
3. **Portaldot Layer** — ink! smart contract, POT gas, onchain state

---

## Data Flow

### Create Receipt

```
User                   Browser              AI Layer           Portaldot
 │                        │                    │                   │
 │ Upload file             │                   │                   │
 │────────────────────────►│                   │                   │
 │                        │                   │                   │
 │                        │ SHA-256(file)      │                   │
 │                        │◄─────────────────  │                   │
 │                        │ contentHash        │                   │
 │                        │                   │                   │
 │ Add context             │                   │                   │
 │────────────────────────►│                   │                   │
 │                        │                   │                   │
 │                        │ POST /api/ai       │                   │
 │                        │────────────────────►                   │
 │                        │                   │ classifyArtifact() │
 │                        │                   │ generatePlan()     │
 │                        │ AIReceiptPlan      │                   │
 │                        │◄────────────────── │                   │
 │                        │                   │                   │
 │ Review & edit           │                   │                   │
 │────────────────────────►│                   │                   │
 │                        │                   │                   │
 │                        │ SHA-256(metaJSON) │                   │
 │                        │◄─────────────────  │                   │
 │                        │ metadataHash       │                   │
 │                        │                   │                   │
 │ Confirm transaction     │                   │                   │
 │────────────────────────►│                   │                   │
 │                        │                   │                   │
 │                        │ createReceipt(contentHash, metaHash, type)
 │                        │───────────────────────────────────────►│
 │                        │                   │ Gas: POT           │
 │                        │                   │ Emits: event       │
 │                        │ receiptId + txHash │                   │
 │                        │◄───────────────────────────────────────│
 │                        │                   │                   │
 │ View receipt            │                   │                   │
 │────────────────────────►│                   │                   │
```

### Verify Receipt

```
User                   Browser              Portaldot
 │                        │                    │
 │ Re-upload file          │                   │
 │────────────────────────►│                   │
 │                        │ SHA-256(file)      │
 │                        │◄─────────────────  │
 │                        │ contentHash        │
 │                        │                   │
 │                        │ verifyByContentHash(hash)
 │                        │────────────────────►
 │                        │                   │
 │                        │ OriginReceipt      │
 │                        │◄──────────────────│
 │                        │                   │
 │ AI explains result      │                   │
 │◄────────────────────────│                   │
```

---

## Key Files

| File | Purpose |
|---|---|
| `lib/hash.ts` | Browser SubtleCrypto SHA-256, canonical JSON serialization |
| `lib/types.ts` | Shared TypeScript types (ReceiptType, AIReceiptPlan, OriginReceipt) |
| `lib/portaldotAdapter.ts` | Portaldot blockchain abstraction (live + mock modes) |
| `lib/aiReceiptPlanner.ts` | AI plan generation (real AI + deterministic fallback) |
| `app/create/page.tsx` | Multi-step receipt creation workflow |
| `app/verify/page.tsx` | File verification page |
| `app/receipt/[id]/page.tsx` | Public receipt display |
| `app/demo/page.tsx` | Automated demo workflow |
| `app/api/ai/route.ts` | Server-side AI API route |
| `contracts/origin_receipt_registry/src/lib.rs` | ink! smart contract |

---

## Security Properties

| Property | How |
|---|---|
| File privacy | SHA-256 computed in browser; file never sent to any server |
| No duplicate registration | Contract rejects duplicate `content_hash` |
| Immutable receipts | Contract has no update or delete functions |
| No admin | No owner, no upgrade keys |
| Open source | MIT license, contract source published |

---

## Portaldot Integration Points

Live mode connects to a deployed contract through `lib/portaldotAdapter.ts`:

```typescript
// Replace createLiveAdapter() with:
import { ApiPromise, WsProvider } from '@polkadot/api';
import { ContractPromise } from '@polkadot/api-contract';
import { web3Enable, web3Accounts } from '@polkadot/extension-dapp';

const provider = new WsProvider(process.env.NEXT_PUBLIC_PORTALDOT_RPC);
const api = await ApiPromise.create({ provider });
const contract = new ContractPromise(api, ABI, CONTRACT_ADDRESS);
```

The ABI is generated by `cargo contract build` at
`contracts/origin_receipt_registry/target/ink/origin_receipt_registry.json`
and copied to `apps/web/lib/contracts/origin_receipt_registry.json`.

Only the hashes, receipt type, issuer wallet, and timestamp are stored on-chain.
Title, public summary, tool list, and review flags contribute to the metadata
hash but are not recoverable from the contract in the MVP.

The contract uses ink! 5 and requires a compatible Contracts pallet. The legacy
Portaldot local binary currently documented at `portaldot-dev.readthedocs.io`
does not accept this ABI; use `substrate-contracts-node >= 0.42.0` for local
integration tests until Portaldot provides a compatible runtime endpoint.

Local validation completed with `substrate-contracts-node 0.42.0`: deployment,
`create_receipt`, `receipt_count`, and `get_receipt` were exercised against a
real ephemeral chain.
