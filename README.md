# BCH Micro-Escrow & Agent Settlement

A minimal, on-chain-inspired micro-escrow primitive for **Bitcoin Cash Layla (Chipnet)**, designed for agents, merchants, and P2P users.

This repo is a **small but production-quality demo**: clean TypeScript code, a polished React UI, and an SDK-style client ready for automation. The on-chain behavior is modeled as a UTXO contract and wired through a demo BCH client, with clear extension points for full Chipnet + Layla integration.

---

## Blaze2025 Hackathon

This project was built for **Blaze2025**, a virtual hackathon for Bitcoin Cash on **Chipnet + Layla CHIPs**.

It aims to score well on:

- **Clear contract intent** – escrow logic is explicit, documented, and typed.
- **Stable & maintainable code** – minimal dependencies, small files, clear layering.
- **Efficient architecture** – separation between UI, escrow library, and SDK/client.

---

## What This Project Does

- **Creates a micro-escrow UTXO** for a receiver, locked by:
  - a **secret hash** (hash of a preimage/secret) and
  - a **timeout** that enables refund to the sender.
- **Releases** escrow when the receiver provides the correct preimage.
- **Refunds** escrow to the sender after timeout (simulated in the demo for instant UX).
- Exposes a **minimal SDK-style client** suitable for:
  - agent workflows (micro-jobs, task-based payouts),
  - merchant integrations, and
  - P2P payments with built-in, trust-minimized safety.

The current implementation focuses on **demo correctness and architecture** rather than full-production, on-chain deployment. Escrow operations are wired through a **demo BCH client** that simulates broadcasting and tracking transactions, while documenting where a real Chipnet node or API would plug in.

---

## Why BCH and Layla CHIPs?

Bitcoin Cash offers:

- **Low fees and high throughput**, ideal for micro-escrow and micro-payments.
- A **UTXO model** that maps naturally to escrowed funds.

The **Layla upgrade CHIPs** introduce:

- More flexible **SIGHASH modes** and policy controls.
- Powerful **introspection-style contract patterns**.
- A richer foundation for **covenant-like escrows**, multi-hop payments, and agent automation.

This project is designed around those capabilities, even when the exact opcodes/flags are not yet exposed by the chosen JavaScript tooling.

---

## Architecture Overview

High-level architecture:

- **React + Tailwind Frontend** (Vite, TypeScript) in `frontend/`
- **Escrow Logic Library** in `frontend/src/lib/escrow.ts`
- **BCH Utilities / Demo Client** in `frontend/src/lib/bch.ts`
- **Shared Types** in `frontend/src/lib/types.ts`
- **SDK-style Client** in `sdk/escrowClient.ts`
- **Docs** in `docs/`

```mermaid
flowchart LR
  User --> UI[React Frontend]
  UI --> EscrowLib[Escrow Logic (TS)]
  EscrowLib --> BchClient[Demo BCH Client]
  BchClient --> BCHNode[(BCH Chipnet Node / API)]
```

The `BchClient` in this repo is implemented as a **demo client**: it constructs conceptual transactions, assigns demo transaction IDs, and models how funding/spend flows would look. For a production deployment, this client can be swapped with a real Chipnet-connected implementation.

See **`docs/architecture.md`** for a more detailed overview and sequence diagrams.

---

## Key Features

- **Create escrow** with:
  - sender WIF
  - receiver address
  - amount (BCH)
  - secret (preimage)
- **Release escrow** by providing the secret/preimage.
- **Refund escrow** (instant in the demo; time-locked in the conceptual contract).
- **Status-aware UI** with color-coded badges (`pending`, `released`, `refunded`, `error`).
- **SDK** (`EscrowClient`) mirroring the frontend escrow API for agent integrations.

---

## Quickstart

### Prerequisites

- **Node.js 18+** (or Node 20+)
- **npm 8+** (ships with recent Node releases)

### Install & Run

```bash
cd C:/Users/Owner/CascadeProjects
# or your clone directory

# install dependencies (root + frontend workspace)
npm install

# start dev server
npm run dev
```

Then open the printed URL (typically `http://localhost:5173/`) in your browser.

You should see:

- A one-line description of the app.
- A **form** to create a new escrow.
- A **list** of escrows and their status.

> Note: This project runs in **demo mode** out-of-the-box. It does not broadcast real Chipnet transactions without additional configuration. The code is structured so that a real BCH client can be plugged in with minimal changes.

---

## How It Works (High Level)

### UTXO Escrow Pattern

Each escrow conceptually corresponds to a **single UTXO** with a locking script enforcing:

- **Happy Path (Receiver release)**
  - Receiver provides the **preimage** whose hash matches `secretHash`.
  - Transaction spends the escrow UTXO to the receiver.

- **Refund Path (Sender timeout)**
  - After a **timeout height/timestamp**, the sender can spend the UTXO back to their own address.

This is modeled as a **two-path contract**:

1. Receiver can unlock with knowledge of the secret.
2. Sender can unlock after timeout.

See **`docs/escrow-contract.md`** for a more detailed discussion and script pseudocode.

### Frontend Flow

1. User fills out the **Create Escrow** form.
2. `frontend/src/lib/escrow.ts`:
   - Derives `secretHash` from the provided secret.
   - Constructs a conceptual escrow locking script (2-path contract).
   - Calls the demo BCH client to create a funding transaction.
   - Persists the resulting `Escrow` object in memory (and UI state).
3. The list view displays each escrow with its status.
4. On **Release**, the user provides the secret again; the library verifies the hash and transitions status to `released`.
5. On **Refund**, the sender re-provides their WIF and the library transitions status to `refunded` (demo mode simulates the timeout condition).

### SDK Flow

For agents and backend services, the **SDK** in `sdk/escrowClient.ts` offers a minimal wrapper:

- `createEscrow`
- `releaseEscrow`
- `refundEscrow`
- `fetchEscrowById`

Internally, it delegates to the shared TypeScript logic in `frontend/src/lib/escrow.ts`, so behavior stays consistent across UI and automation.

---

## Layla CHIPs

This project is built with the **Layla upgrade** in mind:

- **SIGHASH improvements** make it easier to commit to exactly the parts of the transaction that matter for the escrow (inputs, specific outputs, and amounts).
- **Introspection-style capabilities** (reading aspects of the current transaction from script) enable cleaner, covenant-like patterns:
  - enforce that the output goes to the receiver
  - enforce exact amounts
  - restrict how many times a UTXO can be rolled over

In this repo:

- The **script design** in `docs/escrow-contract.md` and comments in `frontend/src/lib/escrow.ts` explicitly call out where Layla-style features would be used.
- The **current demo client** focuses on modeling the behavior and types rather than executing full Layla scripts.

See **`docs/escrow-contract.md`** for more details.

---

## What Is Implemented vs. Planned

**Implemented Today (Demo Mode)**

- Type-safe `Escrow` model and API.
- Creation, release, and refund flows in the frontend.
- A demo BCH client modeling funding and spending.
- React UI with modern, responsive layout.
- SDK-style wrapper for agent integrations.

**Planned for a Full Implementation**

- Real Chipnet connectivity via a BCH node or trusted API.
- Actual on-chain funding/locking and spending/unlocking transactions.
- Layla-specific SIGHASH flags and introspection usage inside the script.
- Persistent storage (database or wallet indexer) for escrows.

---

## Future Work

See **`docs/future-work.md`** for a more detailed roadmap. Highlights:

- **Phase 2** – multi-party escrow, improved timeout logic, and richer status tracking.
- **Phase 3** – AI-agent integrations for automated micro-jobs and streaming payouts.
- **Phase 4** – merchant checkout plugins, RWA/DeFi extensions, and on-chain dispute resolution.

---

## Ecosystem & Sponsors

This micro-escrow primitive is designed as **infrastructure** that other BCH projects can plug into:

- **BCH Bull (leverage / hedging)** – use micro-escrow as a settlement layer for OTC deals or batched position closes between parties that do not fully trust each other.
- **General Protocols (UTXO DeFi infra)** – integrate this escrow into higher-order UTXO contracts (vaults, structured products), especially when Layla loops/functions are available.
- **Selene Wallet** – offer one-tap "pay with escrow" in a consumer wallet, with auto-release after delivery or confirmation.
- **CashStamps / BGA / BCH-1 grants** – escrow-backed vouchers, donation streams, or milestone-based grant disbursements.

The goal is for **BCH Micro-Escrow & Agent Settlement** to be a small, composable building block that many ecosystem players can reuse instead of each team re-implementing escrow logic.

---

## Development Notes

- All code is **TypeScript-first** (frontend + SDK).
- UI is built with **Vite + React + Tailwind CSS**.
- The BCH logic is designed for **clear extension** towards full on-chain behavior.

You can explore the code starting from:

- `frontend/src/App.tsx` – main UI composition.
- `frontend/src/lib/escrow.ts` – escrow core logic.
- `frontend/src/lib/bch.ts` – demo BCH client and network abstraction.
- `sdk/escrowClient.ts` – SDK-style facade.

---

## License & Credits

- Licensed under the **MIT License**.
- Built for **Blaze2025** and the **Bitcoin Cash** community.
- Inspired by ongoing work around BCH **Layla CHIPs**, covenants, and agent-driven micro-payments.
