import type React from "react";
import { useState } from "react";
import type { Escrow } from "../lib/types";
import { releaseEscrow, refundEscrow } from "../lib/escrow";
import { formatBch } from "../lib/bch";
import TxStatusBadge from "./TxStatusBadge";

interface EscrowListProps {
  escrows: Escrow[];
  onUpdate: (escrow: Escrow) => void;
}

const shorten = (value: string, length = 10): string => {
  if (value.length <= length) return value;
  const half = Math.floor(length / 2);
  return `${value.slice(0, half)}…${value.slice(-half)}`;
};

const EscrowList: React.FC<EscrowListProps> = ({ escrows, onUpdate }) => {
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleReleaseClick = async (escrow: Escrow) => {
    const preimage = window.prompt(
      "Enter the secret (preimage) used to create this escrow:",
    );
    if (!preimage) {
      return;
    }
    setBusyId(escrow.id);
    try {
      const updated = await releaseEscrow({ preimage, escrow });
      onUpdate(updated);
    } catch (err) {
      console.error(err);
      window.alert("Failed to release escrow. See console for details.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRefundClick = async (escrow: Escrow) => {
    const senderWif = window.prompt(
      "Enter the sender WIF to refund this escrow (demo mode):",
    );
    if (!senderWif) {
      return;
    }
    setBusyId(escrow.id);
    try {
      const updated = await refundEscrow({ senderWif, escrow });
      onUpdate(updated);
    } catch (err) {
      console.error(err);
      window.alert("Failed to refund escrow. See console for details.");
    } finally {
      setBusyId(null);
    }
  };

  if (escrows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 p-5 text-sm text-slate-400">
        No escrows yet. Create one on the left to see it appear here. Each
        entry models a single UTXO locked by a two-path escrow script.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {escrows.map((escrow) => (
        <article
          key={escrow.id}
          className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 shadow-md shadow-black/30"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="text-xs font-mono text-slate-400">
              <span className="text-slate-500">Escrow</span>{" "}
              {shorten(escrow.id, 18)}
            </div>
            <TxStatusBadge status={escrow.status} />
          </div>

          <div className="mb-2 grid grid-cols-2 gap-3 text-xs text-slate-300 sm:grid-cols-3">
            <div>
              <div className="text-slate-500">Amount</div>
              <div className="font-semibold text-emerald-300">
                {formatBch(escrow.amountSats)} BCH
              </div>
            </div>
            <div>
              <div className="text-slate-500">Sender</div>
              <div className="font-mono text-[11px]">
                {shorten(escrow.senderAddress, 20)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Receiver</div>
              <div className="font-mono text-[11px]">
                {shorten(escrow.receiverAddress, 20)}
              </div>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              Created at{" "}
              {new Date(escrow.createdAt).toLocaleString(undefined, {
                hour12: false,
              })}
            </div>
            <div className="flex gap-2">
              {escrow.status === "pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => handleReleaseClick(escrow)}
                    disabled={busyId === escrow.id}
                    className="inline-flex items-center rounded-lg bg-emerald-500/90 px-3 py-1.5 text-xs font-medium text-slate-950 shadow shadow-emerald-500/40 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Release (secret)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRefundClick(escrow)}
                    disabled={busyId === escrow.id}
                    className="inline-flex items-center rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 shadow hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Refund (timeout)
                  </button>
                </>
              )}
              {escrow.status !== "pending" && (
                <span className="text-[11px] text-slate-500">
                  Settlement complete in demo mode.
                </span>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export default EscrowList;
