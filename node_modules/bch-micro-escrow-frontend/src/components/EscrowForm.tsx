import type React from "react";
import { useState } from "react";
import type { Escrow } from "../lib/types";
import { createEscrow } from "../lib/escrow";
import { formatBch } from "../lib/bch";

interface EscrowFormProps {
  onCreated: (escrow: Escrow) => void;
}

const EscrowForm: React.FC<EscrowFormProps> = ({ onCreated }) => {
  const [senderWif, setSenderWif] = useState("");
  const [receiverAddress, setReceiverAddress] = useState("");
  const [amountBch, setAmountBch] = useState("");
  const [secret, setSecret] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedAmount = Number.parseFloat(amountBch);
    if (!senderWif || !receiverAddress || !secret || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Please fill in all fields with valid values.");
      return;
    }

    const amountSats = Math.round(parsedAmount * 1e8);

    setIsSubmitting(true);
    try {
      const escrow = await createEscrow({
        senderWif,
        receiverAddress,
        amountSats,
        secret,
      });
      onCreated(escrow);
      setSuccess(
        `Escrow created in demo mode for ${formatBch(escrow.amountSats)} BCH.`,
      );
      setAmountBch("");
      setSecret("");
    } catch (err) {
      console.error(err);
      setError("Failed to create escrow. Please check your inputs and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow-lg shadow-black/40">
      <h2 className="mb-2 text-lg font-semibold tracking-tight">
        Create Micro-Escrow
      </h2>
      <p className="mb-4 text-sm text-slate-400">
        Create a trust-minimized escrow UTXO on Bitcoin Cash (Chipnet) secured by a
        secret hash and refund timeout. This demo does not broadcast real
        transactions but models the on-chain behavior.
      </p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            Sender WIF
          </label>
          <textarea
            value={senderWif}
            onChange={(e) => setSenderWif(e.target.value)}
            className="min-h-[60px] w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 shadow-inner shadow-black/30 outline-none ring-0 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
            placeholder="Private key (WIF) used to fund the escrow (demo only)."
          />
          <p className="text-[11px] text-slate-500">
            In a real deployment, WIFs should be managed by a wallet and never
            pasted into the browser. This field is for demo purposes only.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            Receiver address
          </label>
          <input
            type="text"
            value={receiverAddress}
            onChange={(e) => setReceiverAddress(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 shadow-inner shadow-black/30 outline-none ring-0 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
            placeholder="bchtest:..."
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1 space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Amount (BCH)
            </label>
            <input
              type="number"
              min="0"
              step="0.00000001"
              value={amountBch}
              onChange={(e) => setAmountBch(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 shadow-inner shadow-black/30 outline-none ring-0 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
              placeholder="0.0100"
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Secret (preimage)
            </label>
            <input
              type="text"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 shadow-inner shadow-black/30 outline-none ring-0 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
              placeholder="e.g. order-1234-secret"
            />
            <p className="text-[11px] text-slate-500">
              The receiver must know this secret (or its hash) to release the
              escrow. The app derives a SHA-256 hash off-chain using @bitauth/libauth.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-100">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-xl border border-emerald-500/60 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-100">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 shadow-lg shadow-emerald-500/40 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating escrow..." : "Create escrow"}
        </button>
      </form>
    </div>
  );
};

export default EscrowForm;
