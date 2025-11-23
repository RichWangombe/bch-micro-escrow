import type { Escrow } from "./types";
import { sha256Hex } from "./crypto";

export type BchNetwork = "chipnet" | "mainnet";

export interface BchClientConfig {
  network: BchNetwork;
}

export interface FundingTxResult {
  fundingTxId: string;
  rawTxHex: string;
}

export interface SpendEscrowParams {
  mode: "release" | "refund";
  escrow: Escrow;
  preimage?: string;
  senderWif?: string;
}

export interface SpendEscrowResult {
  spendingTxId: string;
  rawTxHex: string;
}

/**
 * Minimal BCH client abstraction used by the escrow logic.
 *
 * In this demo implementation, transactions are not actually
 * broadcast to Chipnet. Instead, we:
 * - derive deterministic-looking demo transaction IDs using sha256
 * - return placeholder raw transaction hex
 *
 * The shape of this client is chosen so that a future implementation
 * can plug in real Chipnet connectivity (e.g. via @bitauth/libauth
 * wallet templates and a node or API).
 */
export class BchClient {
  private readonly config: BchClientConfig;

  constructor(config: BchClientConfig) {
    this.config = config;
  }

  async createEscrowFundingTransaction(params: {
    senderWif: string;
    receiverAddress: string;
    amountSats: number;
    secretHash: string;
  }): Promise<FundingTxResult> {
    const seed = [
      "fund",
      this.config.network,
      params.senderWif,
      params.receiverAddress,
      String(params.amountSats),
      params.secretHash,
    ].join("|");

    const fundingTxId = await this.deriveDemoTxId(seed);

    // TODO: Replace demo transaction construction with a real
    // Chipnet funding transaction built using @bitauth/libauth
    // wallet templates and broadcast via a BCH node or API.
    const rawTxHex = "00";

    return { fundingTxId, rawTxHex };
  }

  async spendEscrow(params: SpendEscrowParams): Promise<SpendEscrowResult> {
    const seed = [
      "spend",
      this.config.network,
      params.mode,
      params.escrow.id,
      params.preimage ?? "",
      params.senderWif ?? "",
    ].join("|");

    const spendingTxId = await this.deriveDemoTxId(seed);
    const rawTxHex = "00";

    return { spendingTxId, rawTxHex };
  }

  private async deriveDemoTxId(seed: string): Promise<string> {
    const hex = await sha256Hex(seed);
    // Return 32 bytes / 64 hex chars to match typical TXID length.
    return hex.slice(0, 64);
  }
}

export interface ChipnetNetworkInfo {
  height: number | null;
  /** Optional error string for debugging; not shown to end users. */
  error?: string;
}

const CHIPNET_STATUS_URL = "https://chipnet.chaingraph.cash/";

/**
 * Fetch a minimal view of the Chipnet network state by querying the
 * public Chaingraph Chipnet explorer. This is intentionally simple:
 * it performs a single HTTP GET and attempts to parse the latest
 * block height from the HTML. If anything fails (CORS, HTML change,
 * network error), the function degrades gracefully and returns a
 * null height.
 */
export async function fetchChipnetNetworkInfo(): Promise<ChipnetNetworkInfo> {
  try {
    const response = await fetch(CHIPNET_STATUS_URL, { method: "GET" });
    if (!response.ok) {
      return { height: null, error: `http-${response.status}` };
    }

    const html = await response.text();
    // Heuristic: look for the "Blockchain" section and capture the
    // first large integer which represents the latest block height.
    const sectionMatch = html.match(/Blockchain[\s\S]*?(\d{3,})/u);
    if (!sectionMatch) {
      return { height: null, error: "parse-error" };
    }

    const rawHeight = sectionMatch[1].replace(/,/gu, "");
    const height = Number.parseInt(rawHeight, 10);
    if (Number.isNaN(height)) {
      return { height: null, error: "nan-height" };
    }

    return { height };
  } catch (error) {
    return { height: null, error: "network-error" };
  }
}

export function satsFromBch(amountBch: number): number {
  return Math.round(amountBch * 1e8);
}

export function formatBch(amountSats: number): string {
  const value = amountSats / 1e8;
  const fixed = value.toFixed(8);
  return fixed.replace(/0+$/u, "").replace(/\.$/u, "");
}
