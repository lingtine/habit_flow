import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";
import type { Habit, CellData } from "@/lib/types";

/* ──────────────── Habits CRUD ──────────────── */

function habitsCol(userId: string) {
  return collection(db, "users", userId, "habits");
}

function habitDoc(userId: string, habitId: string) {
  return doc(db, "users", userId, "habits", habitId);
}

export async function fetchHabits(userId: string): Promise<Habit[]> {
  const snap = await getDocs(
    query(habitsCol(userId), orderBy("created_at", "asc"))
  );
  return snap.docs.map((d) => ({
    id: d.id,
    user_id: userId,
    ...d.data(),
  })) as Habit[];
}

export async function createHabit(
  userId: string,
  data: { title: string; note?: string; icon?: string; color?: string }
): Promise<string> {
  const ref = doc(habitsCol(userId));
  await setDoc(ref, {
    title: data.title,
    note: data.note ?? null,
    icon: data.icon ?? "flame",
    color: data.color ?? "indigo",
    is_archived: false,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return ref.id;
}

export async function updateHabit(
  userId: string,
  habitId: string,
  data: { title?: string; note?: string; icon?: string; color?: string; is_archived?: boolean }
): Promise<void> {
  await updateDoc(habitDoc(userId, habitId), {
    ...data,
    updated_at: serverTimestamp(),
  });
}

export async function deleteHabit(
  userId: string,
  habitId: string
): Promise<void> {
  await updateDoc(habitDoc(userId, habitId), {
    is_archived: true,
    updated_at: serverTimestamp(),
  });
}

export async function hardDeleteHabit(
  userId: string,
  habitId: string
): Promise<void> {
  await deleteDoc(habitDoc(userId, habitId));
}

/* ──────────────── Cells (check-ins) ──────────────── */

function cellsCol(userId: string) {
  return collection(db, "users", userId, "cells");
}

function cellDoc(userId: string, cellId: string) {
  return doc(db, "users", userId, "cells", cellId);
}

/** cellId format: "habitId:yyyy-MM-dd" */
export async function fetchCells(userId: string): Promise<Record<string, CellData>> {
  const snap = await getDocs(cellsCol(userId));
  const cells: Record<string, CellData> = {};
  snap.docs.forEach((d) => {
    cells[d.id] = d.data() as CellData;
  });
  return cells;
}

export async function upsertCell(
  userId: string,
  cellId: string,
  data: CellData
): Promise<void> {
  if (data.status === "empty" && !data.note) {
    await deleteDoc(cellDoc(userId, cellId));
  } else {
    await setDoc(cellDoc(userId, cellId), data);
  }
}

export async function upsertCellNote(
  userId: string,
  cellId: string,
  note: string
): Promise<void> {
  const ref = cellDoc(userId, cellId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { note: note || null });
  } else {
    await setDoc(ref, { status: "empty", note: note || null });
  }
}
