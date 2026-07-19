import { motion } from "framer-motion";
import { useMidnight } from "../context/MidnightContext";
import type { Role } from "../types";

const roles: { value: Role; label: string }[] = [
  { value: "teacher", label: "Teacher" },
  { value: "student", label: "Student" },
];

export function RoleSwitcher() {
  const { role, setRole } = useMidnight();

  return (
    <div className="relative flex items-center gap-1 rounded-full border border-white/40 bg-white/30 p-1 shadow-[0_8px_30px_rgba(76,29,149,0.08)] backdrop-blur-lg">
      {roles.map((r) => {
        const active = role === r.value;
        return (
          <button
            key={r.value}
            type="button"
            onClick={() => setRole(r.value)}
            className="relative rounded-full px-5 py-2 text-sm font-semibold"
          >
            {active && (
              <motion.span
                layoutId="role-pill"
                className="absolute inset-0 rounded-full bg-gradient-to-br from-accent-500 to-ink-700 shadow-md shadow-accent-500/30"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className={`relative z-10 transition-colors duration-200 ${active ? "text-white" : "text-ink-700 hover:text-ink-900"}`}>
              {r.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
