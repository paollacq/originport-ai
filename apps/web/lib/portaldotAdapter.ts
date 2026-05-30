/**
 * portaldotAdapter.ts
 *
 * Isolates ALL Portaldot/Substrate blockchain interactions.
 *
 * ─────────────────────────────────────────────────────────────
 * HOW TO CONNECT THE REAL PORTALDOT SDK
 * ─────────────────────────────────────────────────────────────
 * 1. Install: npm install @polkadot/api @polkadot/api-contract @polkadot/extension-dapp
 * 2. Set NEXT_PUBLIC_PORTALDOT_RPC in .env.local
 * 3. Set NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local
 * 4. Deploy the ink! contract and copy its generated ABI into lib/contracts.
 * ─────────────────────────────────────────────────────────────
 */

import { OriginReceipt, ReceiptType, MetadataSchema } from "./types";
import { canonicalizeMetadata } from "./hash";
import { ApiPromise, WsProvider } from "@polkadot/api";
import { ContractPromise } from "@polkadot/api-contract";
import contractMetadata from "./contracts/origin_receipt_registry.json";

const IS_MOCK_MODE =
  !process.env.NEXT_PUBLIC_PORTALDOT_RPC ||
  process.env.NEXT_PUBLIC_PORTALDOT_RPC === "mock";

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
const DEMO_WALLET_ADDRESS = "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY";

const NETWORK_NAME = process.env.NEXT_PUBLIC_NETWORK_NAME || "Portaldot Testnet";
const POT_DECIMALS = 14;

export interface WalletAccount {
  address: string;
  name: string;
}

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
  publicMetadataAvailable: true,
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
  walletAddress: string;
  connectWallet: () => Promise<WalletAccount[]>;
  selectWallet: (address: string) => void;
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
  let walletAddress = "";

  return {
    isConnected: false,
    isMockMode: true,
    networkName: NETWORK_NAME + " (Demo)",
    contractAddress: CONTRACT_ADDRESS,
    get walletAddress() {
      return walletAddress;
    },

    async connectWallet() {
      // [REPLACE_WITH_REAL_SDK] Use @polkadot/extension-dapp here
      await delay(800);
      walletAddress = DEMO_WALLET_ADDRESS;
      return [{ address: walletAddress, name: "Demo wallet" }];
    },

    selectWallet(address) {
      walletAddress = address;
    },

    async estimateGas() {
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
        publicMetadataAvailable: true,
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
      return `https://portalscan.portaldot.io/tx/${txHash}`;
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
  let walletAddress = "";
  let connected = false;

  return {
    get isConnected() {
      return connected;
    },
    isMockMode: false,
    networkName: NETWORK_NAME,
    contractAddress: CONTRACT_ADDRESS,
    get walletAddress() {
      return walletAddress;
    },

    async connectWallet() {
      const { web3Accounts, web3Enable } = await import("@polkadot/extension-dapp");
      const extensions = await web3Enable("OriginPort AI");
      if (!extensions.length) {
        throw new Error("Install a Polkadot-compatible wallet extension and allow access to continue.");
      }

      const accounts = await web3Accounts();
      if (!accounts.length) {
        throw new Error("No wallet accounts are available. Add or expose an account in your wallet extension.");
      }

      connected = true;
      walletAddress = walletAddress || accounts[0].address;
      return accounts.map((account) => ({
        address: account.address,
        name: account.meta.name || shortAddress(account.address),
      }));
    },

    selectWallet(address) {
      walletAddress = address;
    },

    async estimateGas(params) {
      const sender = requireWallet(walletAddress);
      const { contract } = await getLiveContext();
      const gasRequired = await dryRunCreateReceipt(contract, sender, params);
      const tx = contract.tx.createReceipt(
        { gasLimit: gasRequired, storageDepositLimit: null },
        params.contentHash,
        params.metadataHash,
        receiptTypeToChain(params.receiptType)
      );
      const paymentInfo = await tx.paymentInfo(sender);
      return `${formatPot(paymentInfo.partialFee.toString())} POT`;
    },

    async createReceipt(params) {
      try {
        const sender = requireWallet(walletAddress);
        const { api, contract } = await getLiveContext();
        const gasRequired = await dryRunCreateReceipt(contract, sender, params);
        const { web3FromAddress } = await import("@polkadot/extension-dapp");
        const injector = await web3FromAddress(sender);
        const tx = contract.tx.createReceipt(
          { gasLimit: gasRequired, storageDepositLimit: null },
          params.contentHash,
          params.metadataHash,
          receiptTypeToChain(params.receiptType)
        );

        return await new Promise<CreateReceiptResult>((resolve, reject) => {
          let unsubscribe: (() => void) | undefined;
          tx.signAndSend(sender, { signer: injector.signer }, async (result) => {
            if (result.dispatchError) {
              unsubscribe?.();
              reject(new Error(result.dispatchError.toString()));
              return;
            }
            if (!result.status.isFinalized) return;

            unsubscribe?.();
            const contractEvents = (result as unknown as { contractEvents?: ContractEventLike[] }).contractEvents;
            const receiptId = getCreatedReceiptId(contractEvents) ??
              String(await queryReceiptCount(contract, sender));
            const header = await api.rpc.chain.getHeader(result.status.asFinalized);
            resolve({
              success: true,
              receiptId: padReceiptId(receiptId),
              txHash: result.txHash.toHex(),
              blockNumber: header.number.toNumber(),
            });
          }).then((unsub) => {
            unsubscribe = unsub;
          }).catch(reject);
        });
      } catch (error) {
        return { success: false, error: getErrorMessage(error) };
      }
    },

    async getReceipt(id) {
      const sender = walletAddress || CONTRACT_ADDRESS;
      const { contract } = await getLiveContext();
      const { result, output } = await contract.query.getReceipt(
        sender,
        { gasLimit: -1, storageDepositLimit: null },
        BigInt(id)
      );
      assertQuerySucceeded(result);
      return decodeLiveReceipt(output?.toJSON());
    },

    async verifyByContentHash(contentHash) {
      const sender = walletAddress || CONTRACT_ADDRESS;
      const { contract } = await getLiveContext();
      const { result, output } = await contract.query.verifyByContentHash(
        sender,
        { gasLimit: -1, storageDepositLimit: null },
        contentHash
      );
      assertQuerySucceeded(result);
      return decodeLiveReceipt(output?.toJSON());
    },

    getTransactionUrl(txHash) {
      return `https://portalscan.portaldot.io/tx/${txHash}`;
    },

    async getReceiptCount() {
      const sender = walletAddress || CONTRACT_ADDRESS;
      const { contract } = await getLiveContext();
      return queryReceiptCount(contract, sender);
    },
  };
}

let _liveContext: Promise<{ api: ApiPromise; contract: ContractPromise }> | null = null;

function getLiveContext(): Promise<{ api: ApiPromise; contract: ContractPromise }> {
  if (!_liveContext) {
    _liveContext = (async () => {
      const rpcUrl = process.env.NEXT_PUBLIC_PORTALDOT_RPC;
      if (!rpcUrl || rpcUrl === "mock") throw new Error("NEXT_PUBLIC_PORTALDOT_RPC is not configured.");
      if (!process.env.NEXT_PUBLIC_CONTRACT_ADDRESS) throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS is not configured.");
      const api = await ApiPromise.create({ provider: new WsProvider(rpcUrl) });
      return { api, contract: new ContractPromise(api, contractMetadata, CONTRACT_ADDRESS) };
    })();
  }
  return _liveContext;
}

async function dryRunCreateReceipt(contract: ContractPromise, sender: string, params: CreateReceiptParams) {
  const { gasRequired, result, output } = await contract.query.createReceipt(
    sender,
    { gasLimit: -1, storageDepositLimit: null },
    params.contentHash,
    params.metadataHash,
    receiptTypeToChain(params.receiptType)
  );
  assertQuerySucceeded(result);
  const contractError = getContractResultError(output?.toJSON());
  if (contractError) throw new Error(`Contract rejected the receipt: ${contractError}`);
  return gasRequired;
}

async function queryReceiptCount(contract: ContractPromise, sender: string): Promise<number> {
  const { result, output } = await contract.query.receiptCount(
    sender,
    { gasLimit: -1, storageDepositLimit: null }
  );
  assertQuerySucceeded(result);
  return Number(output?.toString() || "0");
}

function assertQuerySucceeded(result: { isErr: boolean; asErr: { toString(): string } }) {
  if (result.isErr) throw new Error(`Contract query failed: ${result.asErr.toString()}`);
}

function receiptTypeToChain(type: ReceiptType): Record<string, null> {
  const variants: Record<ReceiptType, string> = {
    AI_ASSISTED_WORK: "AiAssistedWork",
    HUMAN_REVIEWED_DELIVERY: "HumanReviewedDelivery",
    AGENT_SESSION: "AgentSession",
    DOCUMENT_PROOF: "DocumentProof",
    CODE_OR_REPORT: "CodeOrReport",
  };
  return { [variants[type]]: null };
}

function decodeReceiptType(value: unknown): ReceiptType {
  const variant = typeof value === "string"
    ? value
    : value && typeof value === "object"
      ? Object.keys(value)[0]
      : "";
  const normalized = variant.replace(/_/g, "").toLowerCase();
  const variants: Record<string, ReceiptType> = {
    aiassistedwork: "AI_ASSISTED_WORK",
    humanrevieweddelivery: "HUMAN_REVIEWED_DELIVERY",
    agentsession: "AGENT_SESSION",
    documentproof: "DOCUMENT_PROOF",
    codeorreport: "CODE_OR_REPORT",
  };
  return variants[normalized] || "DOCUMENT_PROOF";
}

function decodeLiveReceipt(value: unknown): OriginReceipt | null {
  if (!value) return null;
  const option = value as Record<string, unknown>;
  const raw = ("some" in option ? option.some : value) as Record<string, unknown> | null;
  if (!raw) return null;
  const id = String(readValue(raw, "id") || "");
  const receiptType = decodeReceiptType(readValue(raw, "receipt_type", "receiptType"));
  return {
    id: padReceiptId(id),
    contentHash: String(readValue(raw, "content_hash", "contentHash") || ""),
    metadataHash: String(readValue(raw, "metadata_hash", "metadataHash") || ""),
    receiptType,
    title: `On-chain receipt #${padReceiptId(id)}`,
    publicSummary: "Only the cryptographic receipt fields are stored on-chain. Public descriptive metadata is not available for this receipt.",
    aiAssisted: receiptType === "AI_ASSISTED_WORK",
    toolsUsed: [],
    humanReviewed: receiptType === "HUMAN_REVIEWED_DELIVERY",
    issuerWallet: String(readValue(raw, "issuer") || ""),
    createdAt: new Date(Number(readValue(raw, "created_at", "createdAt") || 0)).toISOString(),
    network: NETWORK_NAME,
    status: "confirmed",
    publicMetadataAvailable: false,
  };
}

function readValue(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (key in record) return record[key];
  }
}

function getContractResultError(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const error = record.err ?? record.Err;
  return error ? JSON.stringify(error) : null;
}

interface ContractEventLike {
  event: {
    identifier: string;
    args: readonly { toString(): string }[];
  };
}

function getCreatedReceiptId(events: readonly ContractEventLike[] | undefined): string | null {
  const created = events?.find(({ event }) => event.identifier === "OriginReceiptCreated");
  return created?.event.args[0]?.toString() || null;
}

function formatPot(planck: string): string {
  const padded = planck.padStart(POT_DECIMALS + 1, "0");
  const whole = padded.slice(0, -POT_DECIMALS);
  const fraction = padded.slice(-POT_DECIMALS).replace(/0+$/, "").slice(0, 6);
  return fraction ? `${whole}.${fraction}` : whole;
}

function requireWallet(address: string): string {
  if (!address) throw new Error("Connect and select a wallet account before continuing.");
  return address;
}

function padReceiptId(id: string): string {
  return id.padStart(6, "0");
}

function shortAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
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
