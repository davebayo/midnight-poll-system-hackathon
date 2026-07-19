import type { Poll, PollResults, PollStatus } from "../types";

/**
 * Stubbed Midnight client.
 *
 * This mirrors the async, promise-based shape a real Midnight dApp client
 * exposes (wallet connect + contract circuit calls via
 * `@midnight-ntwrk/midnight-js-contracts` / `midnight-js-sdk`), but is
 * backed by localStorage so the UI is fully testable before the Compact
 * contract in `contract/src/poll.compact` is compiled and deployed.
 *
 * SWAP-IN PLAN for the real integration:
 *   - `connect()`            -> wallet.enable() via the Lace/Midnight wallet
 *                               connector, read the public key from the
 *                               connected wallet state.
 *   - `createPoll(...)`      -> contract.callTx.createPoll(topic, question,
 *                               optionLabels, optionCount) through the
 *                               deployed contract instance.
 *   - `vote(...)`            -> contract.callTx.vote(pollId, optionIndex).
 *                               `optionIndex` is supplied as a private
 *                               circuit input, exactly like here — the SDK
 *                               generates the ZK proof client-side so it
 *                               never leaves the browser in plaintext.
 *   - `closePoll(...)`       -> contract.callTx.closePoll(pollId).
 *   - `getPolls()/getResults()` -> read from the public ledger state via
 *                               the contract's state observable / indexer
 *                               query, instead of localStorage.
 *
 * Everywhere below, comments marked `TODO(midnight-sdk)` flag the exact
 * line to replace.
 */

const STORAGE_KEY = "midnight-poll-demo:v1";
const IDENTITY_KEY = "midnight-poll-demo:identity";
const SIMULATED_LATENCY_MS = 250;

interface StoredState {
  polls: Poll[];
  results: Record<string, PollResults>;
  votedBy: Record<string, string[]>; // pollId -> list of voter ids who already voted
}

function loadState(): StoredState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { polls: [], results: {}, votedBy: {} };
  try {
    return JSON.parse(raw) as StoredState;
  } catch {
    return { polls: [], results: {}, votedBy: {} };
  }
}

function saveState(state: StoredState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), SIMULATED_LATENCY_MS));
}

function randomId(): string {
  // TODO(midnight-sdk): replace with the real derived pollId (a hash
  // produced by the `createPoll` circuit) returned from the contract call.
  return crypto.randomUUID();
}

/**
 * Stand-in for the wallet-derived public identity used by the `witness
 * localSecretKey()` in the contract. In the real integration this comes
 * from the connected Midnight wallet, not localStorage.
 */
export function getLocalIdentity(): string {
  // TODO(midnight-sdk): replace with the connected wallet's public key
  // (e.g. `wallet.state().address` or equivalent from the wallet connector).
  let id = localStorage.getItem(IDENTITY_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(IDENTITY_KEY, id);
  }
  return id;
}

export interface CreatePollInput {
  topic: string;
  question: string;
  options: string[];
}

class MidnightPollClient {
  private connected = false;

  async connect(): Promise<string> {
    // TODO(midnight-sdk): await wallet.enable() and confirm the Midnight
    // wallet extension is present before proceeding.
    this.connected = true;
    return delay(getLocalIdentity());
  }

  isConnected(): boolean {
    return this.connected;
  }

  async createPoll(input: CreatePollInput): Promise<Poll> {
    if (input.options.length < 2 || input.options.length > 4) {
      throw new Error("Polls must have between 2 and 4 options");
    }
    const state = loadState();
    const poll: Poll = {
      id: randomId(),
      topic: input.topic,
      question: input.question,
      options: input.options,
      teacherId: getLocalIdentity(),
      status: "open",
      createdAt: Date.now(),
    };
    state.polls.push(poll);
    state.results[poll.id] = input.options.map(() => 0);
    state.votedBy[poll.id] = [];
    saveState(state);
    return delay(poll);
  }

  async closePoll(pollId: string): Promise<void> {
    const state = loadState();
    const poll = state.polls.find((p) => p.id === pollId);
    if (!poll) throw new Error("Poll not found");
    if (poll.teacherId !== getLocalIdentity()) {
      throw new Error("Only the creating teacher can close this poll");
    }
    poll.status = "closed" as PollStatus;
    saveState(state);
    return delay(undefined);
  }

  async vote(pollId: string, optionIndex: number): Promise<void> {
    const state = loadState();
    const poll = state.polls.find((p) => p.id === pollId);
    if (!poll) throw new Error("Poll not found");
    if (poll.status !== "open") throw new Error("Poll is closed");
    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      throw new Error("Invalid option");
    }

    const voterId = getLocalIdentity();
    const voters = state.votedBy[pollId] ?? [];
    if (voters.includes(voterId)) {
      throw new Error("You already voted in this poll");
    }

    // Only the aggregate tally is updated — same as the contract, which
    // never writes the chosen optionIndex to public ledger state.
    const results = state.results[pollId] ?? poll.options.map(() => 0);
    results[optionIndex] += 1;
    state.results[pollId] = results;
    state.votedBy[pollId] = [...voters, voterId];
    saveState(state);
    return delay(undefined);
  }

  async getPolls(): Promise<Poll[]> {
    const state = loadState();
    return delay([...state.polls].sort((a, b) => b.createdAt - a.createdAt));
  }

  async getResults(pollId: string): Promise<PollResults> {
    const state = loadState();
    return delay(state.results[pollId] ?? []);
  }

  async hasVoted(pollId: string): Promise<boolean> {
    const state = loadState();
    const voters = state.votedBy[pollId] ?? [];
    return delay(voters.includes(getLocalIdentity()));
  }
}

export const midnightClient = new MidnightPollClient();
