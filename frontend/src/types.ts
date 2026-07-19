export type Role = "teacher" | "student";

export type PollStatus = "open" | "closed";

export interface Poll {
  id: string;
  topic: string;
  question: string;
  options: string[];
  teacherId: string;
  status: PollStatus;
  createdAt: number;
}

/** Aggregate tallies only — never a per-student vote record. */
export type PollResults = number[];
