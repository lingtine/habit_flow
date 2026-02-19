"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/firebase/auth-context";
import {
  fetchHabits,
  createHabit,
  updateHabit,
  deleteHabit,
} from "@/lib/firebase/firestore";
import type { Habit, HabitFormData } from "@/lib/types";

interface UseHabitsReturn {
  habits: Habit[];
  loading: boolean;
  error: string | null;
  addHabit: (data: HabitFormData) => Promise<void>;
  editHabit: (id: string, data: Partial<HabitFormData>) => Promise<void>;
  removeHabit: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useHabits(): UseHabitsReturn {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setHabits([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await fetchHabits(user.uid);
      setHabits(data.filter((h) => !h.is_archived));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load habits");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const addHabit = useCallback(
    async (data: HabitFormData) => {
      if (!user) return;
      const id = await createHabit(user.uid, data);
      setHabits((prev) => [
        ...prev,
        {
          id,
          user_id: user.uid,
          title: data.title,
          note: data.note ?? null,
          icon: data.icon ?? "flame",
          color: data.color ?? "indigo",
          is_archived: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);
    },
    [user]
  );

  const editHabit = useCallback(
    async (id: string, data: Partial<HabitFormData>) => {
      if (!user) return;
      await updateHabit(user.uid, id, data);
      setHabits((prev) =>
        prev.map((h) =>
          h.id === id ? { ...h, ...data, updated_at: new Date().toISOString() } : h
        )
      );
    },
    [user]
  );

  const removeHabit = useCallback(
    async (id: string) => {
      if (!user) return;
      await deleteHabit(user.uid, id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
    },
    [user]
  );

  return { habits, loading, error, addHabit, editHabit, removeHabit, refresh: load };
}
