# Classroom Polls — Midnight Hackathon Project

A private classroom polling dApp for Midnight. Teachers create topic-based
polls; students vote without their individual choice ever touching public
ledger state — only aggregate tallies are revealed.

## Structure

```
contract/   Compact smart contract (poll.compact)
frontend/   React + TypeScript + Vite app (Teacher & Student dashboards)
```

## How the privacy model works

`vote(pollId, optionIndex)` takes `optionIndex` as a **private circuit
input**. The contract only ever writes an incremented tally to public
ledger state (`tallies`), never the option a specific student chose. A
separate `hasVoted` map (keyed by a hash of `pollId ++ studentId`) enforces
one-vote-per-student without linking identity to choice. See
[`contract/src/poll.compact`](contract/src/poll.compact) for the full
circuit definitions.

## Frontend

Built with Vite + React + TypeScript. Run it:

```bash
cd frontend
npm install
npm run dev
```

Two dashboards, toggled by the role switcher in the header (no real auth —
just a demo-mode switch, per project scope):

- **Teacher**: create a poll (topic, question, 2-4 options), view live
  results as a bar chart, close a poll.
- **Student**: see open polls, vote once per poll, get a confirmation
  without ever seeing raw tallies leak their own choice.

### Current state: stubbed contract calls

[`frontend/src/lib/midnightClient.ts`](frontend/src/lib/midnightClient.ts)
exposes the exact async method shape a real Midnight SDK client would
(`connect`, `createPoll`, `vote`, `closePoll`, `getPolls`, `getResults`,
`hasVoted`), but is currently backed by `localStorage` so the full UI flow
(create → vote → see tallies update) is demoable without a deployed
contract, proof server, or wallet extension.

Every method has a `TODO(midnight-sdk)` comment marking exactly what to
replace with a real call once the contract is compiled and deployed:

1. Compile `contract/src/poll.compact` with `compactc` and generate the
   TypeScript contract bindings.
2. Replace `getLocalIdentity()` with the connected wallet's public key
   (via the Lace/Midnight wallet connector's `enable()`/state API).
3. Replace each `midnightClient` method body with the matching
   `contract.callTx.<circuitName>(...)` call from
   `@midnight-ntwrk/midnight-js-contracts`.
4. Replace `getPolls`/`getResults` with reads from the contract's ledger
   state observable or indexer query instead of `localStorage`.

Because the stub mirrors the real SDK's async/Promise shape, none of the
React components (`TeacherDashboard`, `StudentDashboard`,
`CreatePollForm`, `ResultsBar`) need to change when you swap in the real
client — only `midnightClient.ts`.

## Contract

See [`contract/src/poll.compact`](contract/src/poll.compact). Targets
Compact `0.13`-era syntax — check it against your installed `compactc`
version and adjust as needed; the Compact language is still evolving
between compiler releases. Circuits:

- `createPoll(topic, question, optionLabels, optionCount)` → returns `pollId`
- `vote(pollId, optionIndex)` — `optionIndex` is a private input
- `closePoll(pollId)` — restricted to the creating teacher
- `getResults(pollId)` — returns the aggregate tally vector
