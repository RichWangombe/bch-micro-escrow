# Future Work

This document sketches a roadmap for extending **BCH Micro-Escrow & Agent Settlement** beyond the current demo.

---

## Phase 2 – Stronger Escrow Semantics

- **Real Chipnet Integration**
  - Connect `frontend/src/lib/bch.ts` to a real BCH Chipnet node or API.
  - Construct, sign, and broadcast actual transactions.
  - Track confirmations and display them in the UI.

- **On-Chain Timeouts**
  - Move refund eligibility from demo logic into the locking script.
  - Enforce block height/timestamp on-chain.

- **Persistent Storage**
  - Add a small backend or indexer to persist escrows beyond the browser session.
  - Expose a simple REST/gRPC interface for querying escrow status.

---

## Phase 3 – Agent & Automation Integrations

- **Agent-Friendly SDK**
  - Publish `sdk/escrowClient.ts` as an NPM package.
  - Provide examples for:
    - AI agents executing micro-jobs and collecting escrowed payments.
    - Scripted payouts for task marketplaces.

- **Webhook / Event System**
  - Notify external systems when escrows are created, released, or refunded.
  - Integrate with agent frameworks via webhooks or message queues.

- **Batching & Fee Optimization**
  - Use batching strategies to reduce fees when many escrows settle around the same time.
  - Explore Layla-style SIGHASH patterns that support efficient multi-party settlements.

---

## Phase 4 – Merchant & Consumer UX

- **Merchant Checkout Plugins**
  - Integrate micro-escrow into e-commerce platforms as an optional “buyer protection” layer.
  - Support automatic release after delivery confirmation.

- **Recurring & Streaming Payments**
  - Extend the contract design to support recurring escrows and streaming payouts.
  - Combine with Layer-2 or off-chain update mechanisms where appropriate.

- **RWA / DeFi Extensions**
  - Connect escrows to tokenized real-world assets (RWA) on BCH.
  - Allow DeFi-style composition where funds move through lending or yield protocols while escrowed.

---

## Phase 5 – Governance & Dispute Resolution

- **Multi-Signature Escrows**
  - Introduce third-party arbiters or DAOs for disputes.
  - Design scripts where an arbiter can co-sign releases or refunds under clear rules.

- **On-Chain Reputation & VOX/DAO Integration**
  - Attach reputation signals or DAO governance decisions to escrow conditions.
  - Use Layla-enabled introspection to link escrows to governance actions.

- **Dispute Protocols**
  - Define standardized, transparent dispute flows:
    - evidence submission
    - timers
    - arbitration outcomes

---

## Long-Term Vision

The long-term goal is to make **micro-escrow a primitive** for:

- AI agents performing micro-tasks and settling trust-minimized payments.
- Merchants and marketplaces offering buyer/seller protection.
- DeFi and RWA systems needing conditional, time-bound holds on funds.

By building on Bitcoin Cash’s UTXO model and Layla CHIPs, we can keep the system:

- **Auditable** – small, clear contracts.
- **Composable** – easy to integrate with other protocols.
- **Efficient** – low fees and scalable throughput.

This repository is **Phase 1**: a clean, hackathon-ready demonstration that shows how such a system can be architected today.
