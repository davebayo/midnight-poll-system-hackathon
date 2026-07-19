import { motion } from "framer-motion";
import { MidnightProvider, useMidnight } from "./context/MidnightContext";
import { RoleSwitcher } from "./components/RoleSwitcher";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { StudentDashboard } from "./components/StudentDashboard";
import "./App.css";

function AuroraBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-aurora-50 via-mist-100 to-bloom-100">
      <motion.div
        className="absolute -top-40 -left-40 h-[32rem] w-[32rem] rounded-full bg-accent-400/30 blur-3xl"
        animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-mist-200/50 blur-3xl"
        animate={{ x: [0, -50, 0], y: [0, 60, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/4 h-[26rem] w-[26rem] rounded-full bg-bloom-200/50 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function AppShell() {
  const { role, connected } = useMidnight();

  return (
    <div className="min-h-screen text-ink-800">
      <AuroraBackground />

      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-10">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-white/40 bg-white/30 p-6 shadow-[0_8px_30px_rgba(76,29,149,0.08)] backdrop-blur-lg">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              Classroom Polls
            </h1>
            <p className="mt-1 text-sm text-ink-700/80 sm:text-base">
              Private voting on Midnight — votes stay hidden, only tallies are revealed.
            </p>
          </div>

          <div className="flex flex-col items-end gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
                connected
                  ? "border-accent-400/40 bg-accent-500/10 text-ink-700"
                  : "border-white/40 bg-white/20 text-ink-600"
              }`}
            >
              {connected ? "Wallet connected (demo)" : "Connecting…"}
            </span>
            <RoleSwitcher />
          </div>
        </header>

        <main>{role === "teacher" ? <TeacherDashboard /> : <StudentDashboard />}</main>
      </div>
    </div>
  );
}

function App() {
  return (
    <MidnightProvider>
      <AppShell />
    </MidnightProvider>
  );
}

export default App;
