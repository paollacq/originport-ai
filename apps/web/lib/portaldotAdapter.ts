/**
 * portaldotAdapter.ts
 *
 * Isolates ALL Portaldot/Substrate blockchain interactions.
 *
 * ─────────────────────────────────────────────────────────────
 * HOW TO CONNECT THE REAL PORTALDOT SDK
 * ─────────────────────────────────────────────────────────────
 * 1. Install: npm install @polkadot/api @polkadot/api-contract
 * 2. Set NEXT_PUBLIC_PORTALDOT_RPC in .env.local
 * 3. Set NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local
 * 4. Replace the MOCK implementations below with real SDK calls.
 *    Each function is labeled with [REPLACE_WITH_REAL_SDK].
 * ─────────────────────────────────────────────────────────────
 */

import { OriginReceipt, ReceiptType, MetadataSchema } from "./types";
import { canonicalizeMetadata } from "./hash";

const IS_MOCK_MODE =
  !process.env.NEXT_PUBLIC_PORTALDOT_RPC ||
  process.env.NEXT_PUBLIC_PORTALDOT_RPC === "mock";

const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY";

const NETWORK_NAME = process.env.NEXT_PUBLIC_NETWORK_NAME || "Portaldot Testnet";

function mockTxHash(): string {
  const chars = "0123456789abcdef";
  let hash = "0x";
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * 16)];
  }
  return hash;
}

function mockBlockNumber(): number {
  return Math.floor(Math.random() * 1000000) + 500000;
}

/**
 * In-memory store for demo/mock mode.
 * In production this comes from the blockchain.
 */
const mockStore: Map<string, OriginReceipt> = new Map();
const mockHashIndex: Map<string, string> = new Map(); // contentHash -> id
let mockReceiptCounter = 1;

// Seed a demo receipt so /receipt/000001 always works without running the workflow
const DEMO_SEED_RECEIPT: OriginReceipt = {
  id: "000001",
  contentHash: "0x3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d",
  metadataHash: "0xa1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1",
  receiptType: "AI_ASSISTED_WORK",
  title: "Startup Landing Page v3 — AI-Assisted Delivery",
  publicSummary: "A client-facing landing page declared as AI-assisted and human-reviewed. Created with ChatGPT and Cursor, reviewed and approved by the developer before delivery.",
  aiAssisted: true,
  toolsUsed: ["ChatGPT", "Cursor"],
  humanReviewed: true,
  issuerWallet: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
  createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  txHash: "0x7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f",
  blockNumber: 847293,
  status: "mock",
  network: NETWORK_NAME + " (Demo)",
};
mockStore.set("000001", DEMO_SEED_RECEIPT);
mockHashIndex.set(DEMO_SEED_RECEIPT.contentHash, "000001");
mockReceiptCounter = 2;

export interface CreateReceiptParams {
  contentHash: string;
  metadataHash: string;
  receiptType: ReceiptType;
  title: string;
  publicSummary: string;
  aiAssisted: boolean;
  toolsUsed: string[];
  humanReviewed: boolean;
  walletAddress: string;
}

export interface CreateReceiptResult {
  success: boolean;
  receiptId?: string;
  txHash?: string;
  blockNumber?: number;
  error?: string;
}

export interface PortaldotAdapter {
  isConnected: boolean;
  isMockMode: boolean;
  networkName: string;
  contractAddress: string;
  connectWallet: () => Promise<string>;
  estimateGas: (params: CreateReceiptParams) => Promise<string>;
  createReceipt: (params: CreateReceiptParams) => Promise<CreateReceiptResult>;
  getReceipt: (id: string) => Promise<OriginReceipt | null>;
  verifyByContentHash: (contentHash: string) => Promise<OriginReceipt | null>;
  getTransactionUrl: (txHash: string) => string;
  getReceiptCount: () => Promise<number>;
}

export function createPortaldotAdapter(): PortaldotAdapter {
  if (IS_MOCK_MODE) {
    return createMockAdapter();
  }
  return createLiveAdapter();
}

// ─────────────────────────────────────────────────────────────
// MOCK ADAPTER (demo/local dev)
// ─────────────────────────────────────────────────────────────
function createMockAdapter(): PortaldotAdapter {
  let connected = false;
  let walletAddress = "";

  return {
    isConnected: false,
    isMockMode: true,
    networkName: NETWORK_NAME + " (Demo)",
    contractAddress: CONTRACT_ADDRESS,

    async connectWallet() {
      // [REPLACE_WITH_REAL_SDK] Use @polkadot/extension-dapp here
      await delay(800);
      connected = true;
      walletAddress = "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY";
      return walletAddress;
    },

    async estimateGas(_params) {
      await delay(300);
      // Estimate in POT (mock value — real value from chain)
      return "0.0023 POT";
    },

    async createReceipt(params) {
      await delay(1500); // Simulate tx time

      // Check for duplicate content hash
      if (mockHashIndex.has(params.contentHash)) {
        return {
          success: false,
          error: "A receipt with this content hash already exists.",
        };
      }

      const id = String(mockReceiptCounter++).padStart(6, "0");
      const receipt: OriginReceipt = {
        id,
        contentHash: params.contentHash,
        metadataHash: params.metadataHash,
        receiptType: params.receiptType,
        title: params.title,
        publicSummary: params.publicSummary,
        aiAssisted: params.aiAssisted,
        toolsUsed: params.toolsUsed,
        humanReviewed: params.humanReviewed,
        issuerWallet: params.walletAddress || walletAddress,
        createdAt: new Date().toISOString(),
        txHash: mockTxHash(),
        blockNumber: mockBlockNumber(),
        network: NETWORK_NAME + " (Demo)",
        status: "mock",
      };

      mockStore.set(id, receipt);
      mockHashIndex.set(params.contentHash, id);

      return {
        success: true,
        receiptId: id,
        txHash: receipt.txHash,
        blockNumber: receipt.blockNumber,
      };
    },

    async getReceipt(id) {
      await delay(200);
      return mockStore.get(id) ?? null;
    },

    async verifyByContentHash(contentHash) {
      await delay(300);
      const id = mockHashIndex.get(contentHash);
      if (!id) return null;
      return mockStore.get(id) ?? null;
    },

    getTransactionUrl(txHash) {
      return `https://explorer.portaldot.io/tx/${txHash}`;
    },

    async getReceiptCount() {
      return mockReceiptCounter - 1;
    },
  };
}

// ─────────────────────────────────────────────────────────────
// LIVE ADAPTER — connect real Portaldot SDK here
// ─────────────────────────────────────────────────────────────
function createLiveAdapter(): PortaldotAdapter {
  /**
   * [REPLACE_WITH_REAL_SDK]
   *
   * Replace the mock implementations below with real @polkadot/api calls.
   *
   * Example contract ABI path: contracts/origin_receipt_registry/target/ink/origin_receipt_registry.json
   *
   * import { ApiPromise, WsProvider } from '@polkadot/api';
   * import { ContractPromise } from '@polkadot/api-contract';
   * import { web3Enable, web3Accounts } from '@polkadot/extension-dapp';
   *
   * const provider = new WsProvider(process.env.NEXT_PUBLIC_PORTALDOT_RPC);
   * const api = await ApiPromise.create({ provider });
   * const contract = new ContractPromise(api, ABI, CONTRACT_ADDRESS);
   */
  console.warn(
    "Live adapter not configured. Falling back to mock mode. " +
      "Set NEXT_PUBLIC_PORTALDOT_RPC in .env.local to enable live mode."
  );
  return createMockAdapter();
}

// ─────────────────────────────────────────────────────────────
// Metadata helpers (shared between adapters)
// ─────────────────────────────────────────────────────────────
export function buildMetadataJson(
  params: CreateReceiptParams,
  contentHash: string
): string {
  const meta: MetadataSchema = {
    schema: "originport.ai.receipt.v1",
    title: params.title,
    receiptType: params.receiptType,
    contentHash,
    metadataHash: "", // filled after hash computed
    aiAssisted: params.aiAssisted,
    toolsUsed: params.toolsUsed,
    humanReviewed: params.humanReviewed,
    publicSummary: params.publicSummary,
    artifactCategory: inferArtifactCategory(params.receiptType),
    riskLevel: "low",
    issuerWallet: params.walletAddress,
    createdAt: new Date().toISOString(),
  };
  return canonicalizeMetadata(meta as unknown as Record<string, unknown>);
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

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// Singleton
let _adapter: PortaldotAdapter | null = null;
export function getAdapter(): PortaldotAdapter {
  if (!_adapter) _adapter = createPortaldotAdapter();
  return _adapter;
}
