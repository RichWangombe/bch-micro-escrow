import type {
  Escrow,
  CreateEscrowParams,
  ReleaseEscrowParams,
  RefundEscrowParams,
} from "./types";
import { BchClient } from "./bch";
import { sha256Hex } from "./crypto";

const escrowStore = new Map<string, Escrow>();

const bchClient = new BchClient({ network: "chipnet" });

async function computeSecretHash(secret: string): Promise<string> {
  return sha256Hex(secret);
}

async function deriveSenderAddressFromWif(senderWif: string): Promise<string> {
  const hex = await sha256Hex(senderWif);
  // NOTE: This is a demo-only representation and not a real CashAddr.
  // In a full implementation, we would decode the WIF using a BCH
  // library, derive the compressed public key, and encode a proper
  // P2PKH CashAddr.
  return `demo:bchtest:${hex.slice(0, 42)}`;
}

function saveEscrow(escrow: Escrow): Escrow {
  escrowStore.set(escrow.id, escrow);
  return escrow;
}

export async function createEscrow(params: CreateEscrowParams): Promise<Escrow> {
  const [secretHash, senderAddress] = await Promise.all([
    computeSecretHash(params.secret),
    deriveSenderAddressFromWif(params.senderWif),
  ]);

  const { fundingTxId } = await bchClient.createEscrowFundingTransaction({
    senderWif: params.senderWif,
    receiverAddress: params.receiverAddress,
    amountSats: params.amountSats,
    secretHash,
  });

  const escrow: Escrow = {
    id: fundingTxId,
    fundingTxId,
    status: "pending",
    senderAddress,
    receiverAddress: params.receiverAddress,
    amountSats: params.amountSats,
    secretHash,
    createdAt: new Date().toISOString(),
  };

  return saveEscrow(escrow);
}

export async function releaseEscrow(
  params: ReleaseEscrowParams,
): Promise<Escrow> {
  const { preimage, escrow } = params;
  const hash = await computeSecretHash(preimage);

  if (hash !== escrow.secretHash) {
    const errored: Escrow = { ...escrow, status: "error" };
    return saveEscrow(errored);
  }

  await bchClient.spendEscrow({
    mode: "release",
    escrow,
    preimage,
  });

  const released: Escrow = { ...escrow, status: "released" };
  return saveEscrow(released);
}

export async function refundEscrow(
  params: RefundEscrowParams,
): Promise<Escrow> {
  const { senderWif, escrow } = params;

  // In a full on-chain deployment, the timeout condition would be
  // enforced by the locking script using CLTV/CSV-style semantics.
  // The demo client assumes the timeout has passed and always
  // allows refunds when invoked.
  await bchClient.spendEscrow({
    mode: "refund",
    escrow,
    senderWif,
  });

  const refunded: Escrow = { ...escrow, status: "refunded" };
  return saveEscrow(refunded);
}

export async function fetchEscrowById(id: string): Promise<Escrow | null> {
  return escrowStore.get(id) ?? null;
}
