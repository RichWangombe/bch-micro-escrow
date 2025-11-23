import type { Escrow } from "../frontend/src/lib/types";
import {
  createEscrow as coreCreateEscrow,
  releaseEscrow as coreReleaseEscrow,
  refundEscrow as coreRefundEscrow,
  fetchEscrowById as coreFetchEscrowById,
} from "../frontend/src/lib/escrow";

export type Network = "chipnet" | "mainnet";

export interface EscrowClientConfig {
  /**
   * Target network for escrow operations.
   * In this demo implementation, the network is forwarded to the
   * underlying BCH client configuration but does not yet change
   * behavior at runtime.
   */
  network: Network;

  /**
   * Optional base URL for a BCH node or API.
   * A future implementation can use this for
   * broadcasting and querying transactions.
   */
  apiBaseUrl?: string;
}

/**
 * SDK-style client for working with BCH micro-escrows.
 *
 * This class is designed to be published as an NPM package in a
 * future iteration. For now, it simply delegates to the shared
 * escrow logic in `frontend/src/lib/escrow.ts` so that the UI and
 * external agents share the same behavior and types.
 */
export class EscrowClient {
  private readonly config: EscrowClientConfig;

  constructor(config: EscrowClientConfig) {
    this.config = config;
  }

  /**
   * Create a new escrow by funding a conceptual escrow UTXO.
   *
   * @param params.senderWif - WIF for the funding (sender) key.
   * @param params.receiverAddress - Cash address of the receiver.
   * @param params.amountSats - Amount to lock in satoshis.
   * @param params.secret - Secret/preimage from which the secretHash is derived.
   */
  async createEscrow(params: {
    senderWif: string;
    receiverAddress: string;
    amountSats: number;
    secret: string;
  }): Promise<Escrow> {
    // In a full implementation, this method could:
    // - augment params with network configuration
    // - forward to a remote API (using apiBaseUrl)
    // For the demo, we simply delegate to the shared escrow logic.
    return coreCreateEscrow(params);
  }

  /**
   * Release an escrow using the correct preimage.
   *
   * @param params.preimage - The secret value whose hash must
   *   match the escrow's secretHash.
   * @param params.escrow - The escrow to release.
   */
  async releaseEscrow(params: { preimage: string; escrow: Escrow }): Promise<Escrow> {
    return coreReleaseEscrow(params);
  }

  /**
   * Refund an escrow back to the sender.
   *
   * @param params.senderWif - WIF for the sender (refund path owner).
   * @param params.escrow - The escrow to refund.
   */
  async refundEscrow(params: { senderWif: string; escrow: Escrow }): Promise<Escrow> {
    return coreRefundEscrow(params);
  }

  /**
   * Fetch an escrow by its ID.
   *
   * In this demo, escrows are tracked in memory. A production
   * implementation would likely query a backend or indexer.
   */
  async fetchEscrowById(id: string): Promise<Escrow | null> {
    return coreFetchEscrowById(id);
  }
}
