import { create } from "zustand";
import { CellData, CellStatus, cellKey } from "./types";

interface DashboardState {
  searchQuery: string;
  showArchived: boolean;
  sidebarOpen: boolean;

  currentMonth: number;
  currentYear: number;

  /** Map of "habitId:date" -> CellData */
  cells: Record<string, CellData>;

  setSearchQuery: (query: string) => void;
  setShowArchived: (show: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  setMonth: (month: number, year: number) => void;
  goNextMonth: () => void;
  goPrevMonth: () => void;

  toggleCell: (habitId: string, date: string) => void;
  setCellNote: (habitId: string, date: string, note: string) => void;
  getCell: (habitId: string, date: string) => CellData;
  initCells: (cells: Record<string, CellData>) => void;
}

const now = new Date();

export const useDashboardStore = create<DashboardState>((set, get) => ({
  searchQuery: "",
  showArchived: false,
  sidebarOpen: true,

  currentMonth: now.getMonth(),
  currentYear: now.getFullYear(),

  cells: {},

  setSearchQuery: (query) => set({ searchQuery: query }),
  setShowArchived: (show) => set({ showArchived: show }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setMonth: (month, year) => set({ currentMonth: month, currentYear: year }),

  goNextMonth: () =>
    set((s) => {
      const next = s.currentMonth === 11 ? 0 : s.currentMonth + 1;
      const year = s.currentMonth === 11 ? s.currentYear + 1 : s.currentYear;
      return { currentMonth: next, currentYear: year };
    }),

  goPrevMonth: () =>
    set((s) => {
      const prev = s.currentMonth === 0 ? 11 : s.currentMonth - 1;
      const year = s.currentMonth === 0 ? s.currentYear - 1 : s.currentYear;
      return { currentMonth: prev, currentYear: year };
    }),

  /** Cycle: empty -> done -> flagged -> empty */
  toggleCell: (habitId, date) =>
    set((s) => {
      const key = cellKey(habitId, date);
      const current = s.cells[key] ?? { status: "empty", note: null };
      const nextStatus: CellStatus =
        current.status === "empty"
          ? "done"
          : current.status === "done"
            ? "flagged"
            : "empty";
      return {
        cells: {
          ...s.cells,
          [key]: { ...current, status: nextStatus },
        },
      };
    }),

  setCellNote: (habitId, date, note) =>
    set((s) => {
      const key = cellKey(habitId, date);
      const current = s.cells[key] ?? { status: "empty", note: null };
      return {
        cells: {
          ...s.cells,
          [key]: { ...current, note: note || null },
        },
      };
    }),

  getCell: (habitId, date) => {
    const key = cellKey(habitId, date);
    return get().cells[key] ?? { status: "empty", note: null };
  },

  initCells: (cells) => set({ cells }),
}));
