import type React from "react";
import type { Escrow } from "../lib/types";

interface TxStatusBadgeProps {
  status: Escrow["status"];
}

const STATUS_STYLES: Record<
  Escrow["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-500/10 text-amber-300 ring-amber-500/40",
  },
  released: {
    label: "Released",
    className: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/40",
  },
  refunded: {
    label: "Refunded",
    className: "bg-slate-500/10 text-slate-300 ring-slate-500/40",
  },
  error: {
    label: "Error",
    className: "bg-rose-500/10 text-rose-300 ring-rose-500/40",
  },
};

const TxStatusBadge: React.FC<TxStatusBadgeProps> = ({ status }) => {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${style.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
};

export default TxStatusBadge;
