import { Habit, CellData, cellKey } from "./types";
import { subDays, format, getDaysInMonth } from "date-fns";

export const MOCK_HABITS: Habit[] = [
  {
    id: "1",
    user_id: "demo-user",
    title: "Meditation",
    note: "10 minutes mindfulness",
    icon: "brain",
    color: "indigo",
    is_archived: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    user_id: "demo-user",
    title: "Exercise",
    note: "30 min workout",
    icon: "dumbbell",
    color: "emerald",
    is_archived: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "3",
    user_id: "demo-user",
    title: "Reading",
    note: "20 pages minimum",
    icon: "book-open",
    color: "amber",
    is_archived: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "4",
    user_id: "demo-user",
    title: "Journaling",
    note: "Daily reflections",
    icon: "pencil",
    color: "rose",
    is_archived: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "5",
    user_id: "demo-user",
    title: "Drink Water",
    note: "8 glasses",
    icon: "coffee",
    color: "sky",
    is_archived: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "6",
    user_id: "demo-user",
    title: "Coding",
    note: "LeetCode or project",
    icon: "rocket",
    color: "violet",
    is_archived: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
];

/**
 * Generate realistic mock cell data for the current and previous month.
 * Some cells get "done", some "flagged", most "empty" for past days.
 */
export function generateMockCells(): Record<string, CellData> {
  const cells: Record<string, CellData> = {};
  const today = new Date();
  const habits = MOCK_HABITS;

  const donePatterns: Record<string, number[]> = {
    "1": [0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 15, 18, 20, 22, 25, 28, 30, 33, 35, 38, 40],
    "2": [0, 1, 3, 4, 6, 7, 9, 10, 12, 14, 17, 19, 21, 24, 27, 31, 34, 37],
    "3": [1, 2, 3, 5, 8, 9, 10, 14, 15, 16, 17, 20, 23, 26, 29, 32, 36, 39],
    "4": [0, 2, 5, 6, 7, 10, 11, 15, 16, 20, 22, 25, 28, 33, 37],
    "5": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40],
    "6": [0, 1, 2, 4, 5, 7, 8, 10, 13, 16, 19, 23, 27, 30, 35],
  };

  const flaggedPatterns: Record<string, number[]> = {
    "1": [4, 19],
    "2": [5, 16],
    "3": [6, 22],
    "4": [3, 13],
    "5": [],
    "6": [3, 11],
  };

  const notePatterns: Record<string, Record<number, string>> = {
    "1": { 4: "Skipped - headache", 19: "Only 3 min" },
    "2": { 5: "Knee pain", 16: "Gym closed" },
    "3": { 6: "Lost the book", 22: "Too tired" },
    "4": { 3: "No inspiration", 13: "Forgot journal" },
    "6": { 3: "Server down", 11: "Stuck on bug" },
  };

  for (const habit of habits) {
    const doneArr = donePatterns[habit.id] ?? [];
    const flagArr = flaggedPatterns[habit.id] ?? [];
    const noteMap = notePatterns[habit.id] ?? {};

    for (const daysAgo of doneArr) {
      const date = format(subDays(today, daysAgo), "yyyy-MM-dd");
      const key = cellKey(habit.id, date);
      cells[key] = { status: "done", note: null };
    }

    for (const daysAgo of flagArr) {
      const date = format(subDays(today, daysAgo), "yyyy-MM-dd");
      const key = cellKey(habit.id, date);
      cells[key] = {
        status: "flagged",
        note: noteMap[daysAgo] ?? null,
      };
    }
  }

  return cells;
}

export function getMockHabits(): Habit[] {
  return MOCK_HABITS;
}

export function getTodayStats(
  habits: Habit[],
  cells: Record<string, CellData>
): { doneCount: number; totalCount: number; flaggedCount: number } {
  const today = format(new Date(), "yyyy-MM-dd");
  let doneCount = 0;
  let flaggedCount = 0;
  for (const h of habits) {
    const key = cellKey(h.id, today);
    const cell = cells[key];
    if (cell?.status === "done") doneCount++;
    if (cell?.status === "flagged") flaggedCount++;
  }
  return { doneCount, totalCount: habits.length, flaggedCount };
}

export function getStreakCount(
  habits: Habit[],
  cells: Record<string, CellData>
): number {
  const today = new Date();
  let streakHabits = 0;

  for (const h of habits) {
    let streak = 0;
    for (let d = 0; d < 60; d++) {
      const date = format(subDays(today, d), "yyyy-MM-dd");
      const key = cellKey(h.id, date);
      const cell = cells[key];
      if (cell?.status === "done") {
        streak++;
      } else if (d > 3) {
        break;
      }
    }
    if (streak > 0) streakHabits++;
  }

  return streakHabits;
}
