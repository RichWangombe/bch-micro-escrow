# Architecture

This document provides a deeper look at the architecture of **BCH Micro-Escrow & Agent Settlement**.

The design emphasizes:

- **Small, readable codebase**
- **Clear layering** between UI, escrow logic, and BCH client
- **Type-safe, future-proof interfaces** for Layla-enabled contracts and agents

---

## High-Level Components

- **Frontend (Vite + React + Tailwind + TS)**
  - Lives in `frontend/`
  - Renders the escrow form, list, and status badges
  - Minimal state management using React hooks

- **Escrow Logic Library**
  - Lives in `frontend/src/lib/escrow.ts`
  - Implements the `Escrow` type and:
    - `createEscrow`
    - `releaseEscrow`
    - `refundEscrow`
    - `fetchEscrowById`
  - Encodes the conceptual UTXO script and contract semantics

- **BCH Client Abstraction**
  - Lives in `frontend/src/lib/bch.ts`
  - Provides a demo `BchClient` that:
    - creates conceptual funding transactions
    - simulates spend transactions
    - generates demo transaction IDs
  - Designed to be replaced by a real Chipnet-connected implementation

- **SDK / Automation Layer**
  - Lives in `sdk/escrowClient.ts`
  - Provides an `EscrowClient` class mirroring the escrow API
  - Intended for agents, micro-service backends, and merchant integrations

---

## Data Model

### Escrow

```ts
export type Escrow = {
  id: string;
  fundingTxId: string;
  status: "pending" | "released" | "refunded" | "error";
  senderAddress: string;
  receiverAddress: string;
  amountSats: number;
  secretHash: string;
  createdAt: string;
};
``

Each `Escrow` instance corresponds conceptually to **one UTXO** locked by an escrow script. In demo mode, escrows are held in memory and surfaced to the UI.

---

## Sequence Diagrams

### 1. `createEscrow`

```mermaid
sequenceDiagram
  participant U as User (Browser)
  participant UI as React UI
  participant EL as EscrowLib (TS)
  participant BC as BchClient (Demo)

  U->>UI: Fill form (senderWif, receiver, amount, secret)
  UI->>EL: createEscrow({ senderWif, receiverAddress, amountSats, secret })
  EL->>EL: Derive secretHash from secret
  EL->>EL: Build conceptual escrow locking script
  EL->>BC: createFundingTransaction(...)
  BC-->>EL: { fundingTxId, rawTxHex }
  EL->>EL: Construct Escrow object (status = "pending")
  EL-->>UI: Escrow
  UI->>UI: Update state, render EscrowList
```

### 2. `releaseEscrow`

```mermaid
sequenceDiagram
  participant U as User (Receiver)
  participant UI as React UI
  participant EL as EscrowLib (TS)
  participant BC as BchClient (Demo)

  U->>UI: Click "Release" and provide preimage
  UI->>EL: releaseEscrow({ preimage, escrow })
  EL->>EL: Hash preimage and compare with escrow.secretHash
  alt Hash matches
    EL->>BC: spendEscrow({ mode: "release", ... })
    BC-->>EL: { spendingTxId }
    EL->>EL: Update Escrow.status = "released"
    EL-->>UI: Updated Escrow
    UI->>UI: Update list
  else Hash mismatch
    EL->>EL: Mark Escrow.status = "error"
    EL-->>UI: Escrow with error
    UI->>UI: Show error
  end
```

### 3. `refundEscrow`

```mermaid
sequenceDiagram
  participant U as User (Sender)
  participant UI as React UI
  participant EL as EscrowLib (TS)
  participant BC as BchClient (Demo)

  U->>UI: Click "Refund" and provide sender WIF
  UI->>EL: refundEscrow({ senderWif, escrow })
  EL->>EL: (Conceptually) check timeout condition
  EL->>BC: spendEscrow({ mode: "refund", ... })
  BC-->>EL: { spendingTxId }
  EL->>EL: Update Escrow.status = "refunded"
  EL-->>UI: Updated Escrow
  UI->>UI: Update list
```

In a full on-chain implementation, the timeout condition would be enforced via the **locking script** and block height/timestamp, rather than in application logic.

---

## Separation of Concerns

- **UI vs Protocol Logic**
  - `App.tsx`, `EscrowForm.tsx`, `EscrowList.tsx`, and `TxStatusBadge.tsx` are purely UI components.
  - They call into the escrow library via a narrow, typed interface.

- **Escrow Library vs BCH Client**
  - `escrow.ts` is responsible for **business rules**:
    - how secrets are hashed
    - what constitutes `pending` vs `released` vs `refunded`
  - `bch.ts` is responsible for **blockchain plumbing**:
    - how transactions are constructed
    - how they are (conceptually) broadcast and identified

- **SDK Layer vs Implementation**
  - `sdk/escrowClient.ts` provides a stable public interface.
  - It delegates to the internal `frontend/src/lib/escrow.ts` logic, making it easy to:
    - embed in other apps
    - wrap with gRPC/REST APIs
    - migrate to a dedicated NPM package later.

---

## Maintainability & Stability

This project is intentionally small:

- Few dependencies (React, Vite, Tailwind, minimal BCH utilities).
- Short, focused files with clear names.
- All important domain concepts (`Escrow`, `BchClient`, `EscrowClient`) are strongly typed.

This makes it easier to:

- Audit escrow logic.
- Swap in a real BCH/Chipnet implementation.
- Extend to multi-party or multi-hop designs.

---

## Where Layla Fits In

While this repo runs in **demo mode**, the architecture is ready for Layla CHIPs:

- The **escrow script** (see `docs/escrow-contract.md`) is written as a two-path UTXO contract.
- The **BCH client abstraction** is where **Layla-driven SIGHASH and introspection** logic would plug in.
- The **SDK** ensures agents only need to reason about `Escrow` objects and configuration, not raw transactions.

This separation keeps the application stable even as lower-level contract mechanics evolve with new CHIPs.
