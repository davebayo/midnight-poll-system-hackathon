import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { midnightClient } from "../lib/midnightClient";
import { useMidnight } from "../context/MidnightContext";
import type { Poll, PollResults } from "../types";
import { CreatePollForm } from "./CreatePollForm";
import { ResultsBar } from "./ResultsBar";

export function TeacherDashboard() {
  const { identity } = useMidnight();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [results, setResults] = useState<Record<string, PollResults>>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await midnightClient.getPolls();
    const mine = all.filter((p) => p.teacherId === identity);
    setPolls(mine);
    const entries = await Promise.all(
      mine.map(async (p) => [p.id, await midnightClient.getResults(p.id)] as const)
    );
    setResults(Object.fromEntries(entries));
    setLoading(false);
  }, [identity]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleClose(pollId: string) {
    await midnightClient.closePoll(pollId);
    refresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr] lg:items-start">
      <div className="lg:sticky lg:top-8">
        <CreatePollForm onCreated={refresh} />
      </div>

      <section className="flex flex-col gap-5 rounded-3xl border border-white/40 bg-white/20 p-6 shadow-[0_8px_30px_rgba(76,29,149,0.06)] backdrop-blur-md sm:p-7">
        <h3 className="text-xl font-bold text-ink-900">Your polls</h3>

        {loading && <p className="text-sm text-ink-600/70">Loading…</p>}
        {!loading && polls.length === 0 && (
          <p className="text-sm text-ink-600/70">You haven't created any polls yet.</p>
        )}

        <ul className="flex flex-col gap-5">
          <AnimatePresence initial={false}>
            {polls.map((poll) => (
              <motion.li
                key={poll.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="rounded-2xl border border-white/40 bg-white/40 p-5 shadow-sm backdrop-blur-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        poll.status === "open"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                          : "border-ink-600/20 bg-ink-600/5 text-ink-600/70"
                      }`}
                    >
                      {poll.status}
                    </span>
                    <h4 className="mt-2 text-lg font-semibold text-ink-900">{poll.topic}</h4>
                    <p className="text-sm text-ink-600/70">{poll.question}</p>
                  </div>
                  {poll.status === "open" && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleClose(poll.id)}
                      className="rounded-full border border-accent-400/40 bg-accent-500/10 px-4 py-1.5 text-sm font-semibold text-accent-600 transition hover:bg-accent-500/20"
                    >
                      Close poll
                    </motion.button>
                  )}
                </div>
                <ResultsBar poll={poll} results={results[poll.id] ?? []} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>
    </div>
  );
}
