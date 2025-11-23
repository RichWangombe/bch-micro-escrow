export type EscrowStatus = "pending" | "released" | "refunded" | "error";

export type Escrow = {
  id: string;
  fundingTxId: string;
  status: EscrowStatus;
  senderAddress: string;
  receiverAddress: string;
  amountSats: number;
  secretHash: string;
  createdAt: string;
};

export interface CreateEscrowParams {
  senderWif: string;
  receiverAddress: string;
  amountSats: number;
  secret: string;
}

export interface ReleaseEscrowParams {
  preimage: string;
  escrow: Escrow;
}

export interface RefundEscrowParams {
  senderWif: string;
  escrow: Escrow;
}
