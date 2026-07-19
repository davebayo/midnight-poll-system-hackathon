import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { midnightClient } from "../lib/midnightClient";
import type { Poll } from "../types";

export function StudentDashboard() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [votedMap, setVotedMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);

  // UI-only: which option is currently highlighted per poll, before the
  // student confirms with "Submit Vote". Purely presentational — the actual
  // vote is still cast by the exact same handleVote/midnightClient.vote call.
  const [selectedOption, setSelectedOption] = useState<Record<string, number>>({});

  const refresh = useCallback(async () => {
    const all = await midnightClient.getPolls();
    const open = all.filter((p) => p.status === "open");
    setPolls(open);
    const entries = await Promise.all(
      open.map(async (p) => [p.id, await midnightClient.hasVoted(p.id)] as const)
    );
    setVotedMap(Object.fromEntries(entries));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleVote(pollId: string, optionIndex: number) {
    setError(null);
    setVotingPollId(pollId);
    try {
      await midnightClient.vote(pollId, optionIndex);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit vote");
    } finally {
      setVotingPollId(null);
    }
  }

  return (
    <div className="grid gap-8">
      <section className="flex flex-col gap-5 rounded-3xl border border-white/40 bg-white/20 p-6 shadow-[0_8px_30px_rgba(76,29,149,0.06)] backdrop-blur-md sm:p-7">
        <h3 className="text-xl font-bold text-ink-900">Open polls</h3>

        {loading && <p className="text-sm text-ink-600/70">Loading…</p>}
        {!loading && polls.length === 0 && (
          <p className="text-sm text-ink-600/70">No open polls right now.</p>
        )}
        {error && <p className="text-sm font-medium text-rose-600">{error}</p>}

        <ul className="grid gap-5 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {polls.map((poll) => {
              const alreadyVoted = votedMap[poll.id];
              const selected = selectedOption[poll.id];
              const isSubmitting = votingPollId === poll.id;

              return (
                <motion.li
                  key={poll.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="rounded-2xl border border-white/40 bg-white/40 p-5 shadow-sm backdrop-blur-sm"
                >
                  <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                    open
                  </span>
                  <h4 className="mt-2 text-lg font-semibold text-ink-900">{poll.topic}</h4>
                  <p className="text-sm text-ink-600/70">{poll.question}</p>

                  <AnimatePresence>
                    {alreadyVoted ? (
                      <motion.div
                        key="voted"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="mt-4 flex items-center gap-3 rounded-xl border border-accent-400/30 bg-accent-500/10 p-4"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-ink-700 text-white shadow-md shadow-accent-500/30">
                          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                            <path
                              d="M12 2 4 5v6c0 5 3.4 8.7 8 9 4.6-.3 8-4 8-9V5l-8-3Z"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinejoin="round"
                            />
                            <path
                              d="m9 12 2 2 4-4"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-900">Vote recorded</p>
                          <p className="text-xs text-ink-600/70">
                            Your choice is cryptographically hidden — only the aggregate tally is ever revealed.
                          </p>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="ballot"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-4 flex flex-col gap-4"
                      >
                        <div className="flex flex-col gap-2">
                          {poll.options.map((label, i) => {
                            const isSelected = selected === i;
                            return (
                              <button
                                key={label}
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => setSelectedOption((prev) => ({ ...prev, [poll.id]: i }))}
                                className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-all duration-200 disabled:cursor-default disabled:opacity-60 ${
                                  isSelected
                                    ? "border-accent-500/50 bg-accent-500/15 text-ink-900 shadow-sm ring-2 ring-accent-400/30"
                                    : "border-white/50 bg-white/40 text-ink-700 hover:border-accent-400/30 hover:bg-white/60"
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        <motion.button
                          type="button"
                          disabled={selected === undefined || isSubmitting}
                          whileHover={selected === undefined || isSubmitting ? undefined : { scale: 1.05 }}
                          whileTap={selected === undefined || isSubmitting ? undefined : { scale: 0.97 }}
                          onClick={() => handleVote(poll.id, selected!)}
                          className="self-start rounded-full bg-gradient-to-br from-accent-500 to-ink-700 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-500/30 transition-opacity disabled:cursor-default disabled:opacity-50"
                        >
                          {isSubmitting ? "Submitting…" : "Submit vote"}
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </section>
    </div>
  );
}
