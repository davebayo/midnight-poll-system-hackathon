import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { midnightClient } from "../lib/midnightClient";

interface Props {
  onCreated: () => void;
}

const inputClasses =
  "w-full rounded-xl border border-white/50 bg-white/40 px-4 py-2.5 text-ink-900 placeholder:text-ink-600/40 outline-none transition-all duration-200 focus:border-accent-400/60 focus:bg-white/60 focus:ring-4 focus:ring-accent-400/20";

export function CreatePollForm({ onCreated }: Props) {
  const [topic, setTopic] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateOption(index: number, value: string) {
    setOptions((prev) => prev.map((opt, i) => (i === index ? value : opt)));
  }

  function addOption() {
    if (options.length >= 4) return;
    setOptions((prev) => [...prev, ""]);
  }

  function removeOption(index: number) {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!topic.trim() || !question.trim()) {
      setError("Topic and question are required");
      return;
    }
    if (cleanedOptions.length < 2) {
      setError("Add at least 2 options");
      return;
    }

    setSubmitting(true);
    try {
      await midnightClient.createPoll({
        topic: topic.trim(),
        question: question.trim(),
        options: cleanedOptions,
      });
      setTopic("");
      setQuestion("");
      setOptions(["", ""]);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create poll");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-5 rounded-3xl border border-white/40 bg-white/30 p-6 shadow-[0_8px_30px_rgba(76,29,149,0.08)] backdrop-blur-md sm:p-7"
      onSubmit={handleSubmit}
    >
      <h3 className="text-xl font-bold text-ink-900">Create a new poll</h3>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-700">
        Topic
        <input
          className={inputClasses}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Photosynthesis"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-700">
        Question
        <input
          className={inputClasses}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Which gas do plants absorb?"
        />
      </label>

      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-medium text-ink-700">Options (2-4)</span>
        {options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={inputClasses}
              value={opt}
              onChange={(e) => updateOption(i, e.target.value)}
              placeholder={`Option ${i + 1}`}
            />
            {options.length > 2 && (
              <button
                type="button"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/40 text-ink-600 transition hover:bg-white/60 hover:text-ink-900"
                onClick={() => removeOption(i)}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        {options.length < 4 && (
          <button
            type="button"
            className="self-start text-sm font-semibold text-accent-600 transition hover:text-ink-700"
            onClick={addOption}
          >
            + Add option
          </button>
        )}
      </div>

      {error && <p className="text-sm font-medium text-rose-600">{error}</p>}

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={submitting ? undefined : { scale: 1.05 }}
        whileTap={submitting ? undefined : { scale: 0.97 }}
        className="self-start rounded-full bg-gradient-to-br from-accent-500 to-ink-700 px-6 py-2.5 font-semibold text-white shadow-lg shadow-accent-500/30 transition-opacity disabled:cursor-default disabled:opacity-60"
      >
        {submitting ? "Creating…" : "Create poll"}
      </motion.button>
    </form>
  );
}
