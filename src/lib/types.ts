export interface Habit {
  id: string;
  user_id: string;
  title: string;
  note: string | null;
  icon: string | null;
  color: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface HabitCheckin {
  habit_id: string;
  user_id: string;
  checkin_date: string;
  created_at: string;
}

export interface HabitStats {
  habit_id: string;
  current_streak: number;
  longest_streak: number;
  total_done_days: number;
  last_checkin_date: string | null;
}

export interface HabitWithStats extends Habit {
  stats: HabitStats;
  checkins: HabitCheckin[];
}

export interface HabitFormData {
  title: string;
  note?: string;
  icon?: string;
  color?: string;
}

/** Cell states: empty (not done), done (green), flagged (red dot) */
export type CellStatus = "empty" | "done" | "flagged";

export interface CellData {
  status: CellStatus;
  note: string | null;
}

/** Unique key for cell lookup: "habitId:yyyy-MM-dd" */
export function cellKey(habitId: string, date: string): string {
  return `${habitId}:${date}`;
}

export type HabitColor =
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet"
  | "orange"
  | "teal";

export const HABIT_COLORS: Record<HabitColor, string> = {
  indigo: "#6366f1",
  emerald: "#10b981",
  amber: "#f59e0b",
  rose: "#f43f5e",
  sky: "#0ea5e9",
  violet: "#8b5cf6",
  orange: "#f97316",
  teal: "#14b8a6",
};

export const HABIT_ICONS = [
  "activity",
  "book-open",
  "brain",
  "coffee",
  "dumbbell",
  "flame",
  "heart",
  "music",
  "pencil",
  "rocket",
  "sun",
  "target",
  "trophy",
  "zap",
] as const;

export type HabitIcon = (typeof HABIT_ICONS)[number];
