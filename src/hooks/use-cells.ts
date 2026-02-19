"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAuth } from "@/lib/firebase/auth-context";
import { fetchCells, upsertCell, upsertCellNote } from "@/lib/firebase/firestore";
import { useDashboardStore } from "@/lib/store";
import type { CellData, CellStatus } from "@/lib/types";
import { cellKey } from "@/lib/types";

/**
 * Syncs Zustand cell state with Firestore.
 * Loads all cells on mount, and exposes write functions
 * that update both local store and remote.
 */
export function useCells() {
  const { user } = useAuth();
  const { cells, initCells, toggleCell: localToggle, setCellNote: localSetNote } =
    useDashboardStore();
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!user || loadedRef.current) return;
    loadedRef.current = true;

    fetchCells(user.uid).then((remoteCells) => {
      if (Object.keys(remoteCells).length > 0) {
        initCells(remoteCells);
      }
    });
  }, [user, initCells]);

  const toggleCell = useCallback(
    async (habitId: string, date: string) => {
      localToggle(habitId, date);

      if (!user) return;
      const key = cellKey(habitId, date);
      const current = useDashboardStore.getState().cells[key] ?? {
        status: "empty" as CellStatus,
        note: null,
      };
      await upsertCell(user.uid, key, current);
    },
    [user, localToggle]
  );

  const setCellNote = useCallback(
    async (habitId: string, date: string, note: string) => {
      localSetNote(habitId, date, note);

      if (!user) return;
      const key = cellKey(habitId, date);
      await upsertCellNote(user.uid, key, note);
    },
    [user, localSetNote]
  );

  return { cells, toggleCell, setCellNote };
}
