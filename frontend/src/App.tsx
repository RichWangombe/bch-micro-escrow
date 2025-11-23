import type React from "react";
import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import Header from "./components/Header";
import Footer from "./components/Footer";
import EscrowForm from "./components/EscrowForm";
import EscrowList from "./components/EscrowList";
import type { Escrow } from "./lib/types";
import { fetchChipnetNetworkInfo } from "./lib/bch";

const STORAGE_KEY = "bch-micro-escrow:escrows";

const App: React.FC = () => {
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [chipnetHeight, setChipnetHeight] = useState<number | null>(null);
  const [chipnetStatus, setChipnetStatus] = useState<
    "idle" | "loading" | "ok" | "error"
  >("idle");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Escrow[];
      if (Array.isArray(parsed)) {
        setEscrows(parsed);
      }
    } catch (err) {
      console.error("Failed to restore escrows from localStorage", err);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(escrows));
    } catch (err) {
      console.error("Failed to persist escrows to localStorage", err);
    }
  }, [escrows]);

  useEffect(() => {
    let cancelled = false;

    const loadNetworkInfo = async () => {
      setChipnetStatus("loading");
      try {
        const info = await fetchChipnetNetworkInfo();
        if (cancelled) return;
        if (info.height != null) {
          setChipnetHeight(info.height);
          setChipnetStatus("ok");
        } else {
          setChipnetStatus("error");
        }
      } catch (error) {
        console.error("Failed to fetch Chipnet network info", error);
        if (!cancelled) {
          setChipnetStatus("error");
        }
      }
    };

    void loadNetworkInfo();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreated = (escrow: Escrow) => {
    setEscrows((prev) => [escrow, ...prev]);
  };

  const handleUpdated = (updated: Escrow) => {
    setEscrows((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  return (
    <Layout>
      <Header />
      <main className="flex-1">
        <section className="mb-8 max-w-3xl">
          <p className="text-sm text-slate-300">
            This is a minimal, Layla-aware micro-escrow primitive on Bitcoin
            Cash (Chipnet). Each escrow models a single UTXO locked by a
            two-path script (release by secret, refund by timeout). The current
            build runs in{" "}
            <span className="font-medium text-emerald-300">demo mode</span>,
            simulating Chipnet transactions while keeping the architecture ready
            for full on-chain deployment.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Chipnet network:{" "}
            {chipnetStatus === "loading" && "checking…"}
            {chipnetStatus === "ok" && chipnetHeight != null && (
              <>height #{chipnetHeight.toLocaleString()}</>
            )}
            {chipnetStatus === "error" &&
              "unavailable (demo continues offline)"}
          </p>
        </section>
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <EscrowForm onCreated={handleCreated} />
          <div className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">
              Escrows on this device
            </h2>
            <p className="text-xs text-slate-400">
              Entries are stored in memory and mirrored to{" "}
              <code className="rounded bg-slate-900 px-1.5 py-0.5">
                localStorage
              </code>{" "}
              for convenience. Refresh the page to confirm state persistence.
            </p>
            <EscrowList escrows={escrows} onUpdate={handleUpdated} />
          </div>
        </section>
      </main>
      <Footer />
    </Layout>
  );
};

export default App;
