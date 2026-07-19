import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { midnightClient, getLocalIdentity } from "../lib/midnightClient";
import type { Role } from "../types";

interface MidnightContextValue {
  role: Role;
  setRole: (role: Role) => void;
  identity: string;
  connected: boolean;
}

const MidnightContext = createContext<MidnightContextValue | null>(null);

export function MidnightProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("teacher");
  const [connected, setConnected] = useState(false);
  const identity = useMemo(() => getLocalIdentity(), []);

  useEffect(() => {
    midnightClient.connect().then(() => setConnected(true));
  }, []);

  const value: MidnightContextValue = { role, setRole, identity, connected };

  return <MidnightContext.Provider value={value}>{children}</MidnightContext.Provider>;
}

export function useMidnight(): MidnightContextValue {
  const ctx = useContext(MidnightContext);
  if (!ctx) throw new Error("useMidnight must be used within MidnightProvider");
  return ctx;
}
