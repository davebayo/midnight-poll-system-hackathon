import { motion } from "framer-motion";
import type { Poll, PollResults } from "../types";

interface Props {
  poll: Poll;
  results: PollResults;
}

export function ResultsBar({ poll, results }: Props) {
  const total = results.reduce((sum, n) => sum + n, 0);

  return (
    <div className="mt-4 flex flex-col gap-3.5">
      {poll.options.map((label, i) => {
        const count = results[i] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <div key={label} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-ink-800">{label}</span>
              <span className="text-ink-600/70">
                {count} vote{count === 1 ? "" : "s"} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-ink-900/10">
              <motion.div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent-400 to-accent-600"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: pct / 100 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
        );
      })}
      <p className="mt-1 text-xs text-ink-600/60">
        {total} total vote{total === 1 ? "" : "s"}
      </p>
    </div>
  );
}
