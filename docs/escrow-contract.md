# Escrow Contract Design

This document describes the **UTXO-based escrow contract** behind BCH Micro-Escrow & Agent Settlement, along with how it maps onto the Layla CHIPs upgrade.

---

## Parties & Parameters

- **Sender (Alice)** – funds the escrow.
- **Receiver (Bob)** – receives the funds if the secret is revealed.

Each escrow is parameterized by:

- `amountSats` – value locked in the UTXO.
- `receiverAddress` – Bob's address.
- `secretHash` – hash of a secret/preimage known initially to Alice (and later Bob).
- `timeoutHeight` or `timeoutTimestamp` – when refund becomes available.

---

## Contract Semantics

The escrow is modeled as a **single UTXO** locked by a script with two spending paths:

1. **Happy Path (Release to Receiver)**
   - Bob spends the UTXO by providing the **preimage** `preimage`.
   - Script verifies `hash(preimage) == secretHash`.
   - Funds are sent to `receiverAddress`.

2. **Refund Path (Timeout to Sender)**
   - After `timeoutHeight` (or `timeoutTimestamp`), Alice can spend the UTXO.
   - Script checks the locktime condition and Alice's key.
   - Funds are sent back to Alice's address.

This design minimizes trust:

- Alice cannot reclaim funds before timeout.
- Bob cannot steal funds without the preimage.
- Neither party needs to trust a third-party custodian.

---

## Script Outline (Pseudocode)

Below is a **conceptual** script outline in a BCH-style assembly (not exact CashAssembly):

```text
# Stack on entry (happy path attempt):
#   <sig> <pubkey> <preimage> <mode>
# where mode = 0 for release, 1 for refund

OP_DUP OP_IF
  # mode == 1 (refund path)
  # Expect Alice's signature + pubkey and enforce timeout
  OP_DROP                 # remove mode
  <AlicePubKeyHash> OP_DUP OP_HASH160 OP_EQUALVERIFY
  OP_CHECKLOCKTIMEVERIFY  # enforce timeoutHeight/timeoutTimestamp
  OP_CHECKSIG
OP_ELSE
  # mode == 0 (release path)
  OP_DROP                 # remove mode
  OP_SHA256 <secretHash> OP_EQUALVERIFY
  <BobPubKeyHash> OP_DUP OP_HASH160 OP_EQUALVERIFY
  OP_CHECKSIG
OP_ENDIF
```

Notes:

- Exact structure and stack ordering can vary; the intent is to show two mutually exclusive paths.
- In practice, locktime enforcement may rely on `nLockTime`/`nSequence` fields and corresponding consensus rules.

---

## On-Chain vs Demo Mode

In this repository:

- The script above is **not fully executed on-chain**.
- Instead:
  - We model the script and its parameters in TypeScript.
  - We validate the **secret preimage** off-chain by computing `secretHash`.
  - We track escrow status (`pending`, `released`, `refunded`, `error`) in application state.

The **BCH client abstraction** (`frontend/src/lib/bch.ts`) is intentionally kept minimal:

- It constructs conceptual transactions and assigns demo transaction IDs.
- It can be upgraded to use a real Chipnet node/API without changing the UI or high-level escrow logic.

---

## How Layla CHIPs Improve This Contract

The Layla upgrade for Bitcoin Cash introduces new capabilities that significantly improve contracts like this micro-escrow:

### 1. Richer SIGHASH Semantics

More flexible SIGHASH modes allow signatures to commit to **exactly** the relevant parts of the transaction:

- Only the escrow input.
- Specific outputs (e.g., the payment to Bob or the refund to Alice).
- Selected metadata fields.

This enables:

- **Safer contract upgrades** – partial commitments mean some fields can remain flexible while critical invariants (amount, recipient) are locked.
- **Better composability** – multiple contracts can interact in one transaction without over-constraining each other.

In our escrow, Layla-style SIGHASH improvements would allow us to:

- Ensure Bob's release transaction can only pay to `receiverAddress` for `amountSats`.
- Ensure Alice's refund transaction is tightly bound to her refund output and timeout condition.

### 2. Introspection-Style Contract Patterns

Layla also enhances the ability for scripts to **inspect aspects of the current transaction**. While the exact opcodes and interface depend on the final CHIPs, the high-level effect is:

- Scripts can check:
  - number and structure of outputs
  - values and locking scripts of outputs
  - fields like locktime and sequence

For this escrow, introspection enables **covenant-like** behavior:

- The escrow UTXO can require that:
  - output 0 pays `amountSats` to `receiverAddress` in the release path.
  - output 0 pays back to Alice in the refund path.
- No other unexpected outputs can be created.

This reduces reliance on off-chain policy and improves **on-chain safety**.

### 3. Future Extensions

With Layla's enhancements, we can extend this design to:

- **Multi-hop escrows** – where one escrow’s release triggers another.
- **Multi-party escrows** – several receivers or senders with shared rules.
- **Streaming micro-payments** – repeatedly updating escrows with small increments.

---

## What Is Implemented vs. Planned

### Implemented in This Repo

- Clear **UTXO-based escrow model** with happy/refund paths.
- Off-chain verification of:
  - `secretHash` derived from preimage.
  - status transitions between `pending`, `released`, and `refunded`.
- A demo BCH client that models funding and spending flows.

### Planned for a Full Layla-Enabled Implementation

- Actual on-chain **locking scripts** deployed on Chipnet.
- Real transactions constructed and signed using a BCH library (e.g., via @bitauth/libauth) with Layla-aware SIGHASH flags.
- Introspection-based checks to enforce output structure and amounts on-chain.
- Integration with a Chipnet node or API for broadcasting and monitoring escrows.

---

## Why This Fits BCH's UTXO Model

- Each escrow is just a **UTXO with a special script** – no global state.
- Funds are always controlled by on-chain rules, not a central custodian.
- Escrows are **composable** with other UTXO-based protocols (payment channels, multi-sig, etc.).
- The design scales naturally with BCH's low fees and throughput, making micro-escrows viable for:
  - small purchases
  - micro-jobs
  - machine-to-machine payments

This project demonstrates how **simple, focused contracts** on Bitcoin Cash can unlock powerful UX patterns when combined with modern frontend tooling and agent-friendly APIs.
