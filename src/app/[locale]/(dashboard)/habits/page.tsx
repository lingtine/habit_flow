"use client";

import { useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { MonthlyGrid } from "@/components/habits/monthly-grid";
import { MonthNavigator } from "@/components/habits/month-navigator";
import { HabitFormDialog } from "@/components/habits/habit-form";
import { DeleteConfirmDialog } from "@/components/habits/delete-confirm";
import { NoteDialog } from "@/components/habits/note-dialog";
import { useHabits } from "@/hooks/use-habits";
import { useCells } from "@/hooks/use-cells";
import { useDashboardStore } from "@/lib/store";
import { cellKey } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Info } from "lucide-react";

export default function HabitsPage() {
  const t = useTranslations("habits");
  const { habits, loading: habitsLoading, addHabit, removeHabit } = useHabits();
  const { cells, toggleCell, setCellNote } = useCells();
  const { currentMonth, currentYear, goNextMonth, goPrevMonth, setMonth } =
    useDashboardStore();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingHabitId, setDeletingHabitId] = useState<string | null>(null);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteTarget, setNoteTarget] = useState<{
    habitId: string;
    date: string;
  } | null>(null);

  const handleAddClick = useCallback(() => setFormOpen(true), []);

  const handleToggleCell = useCallback(
    (habitId: string, date: string) => toggleCell(habitId, date),
    [toggleCell]
  );

  const handleCellContext = useCallback((habitId: string, date: string) => {
    setNoteTarget({ habitId, date });
    setNoteDialogOpen(true);
  }, []);

  const handleNoteSave = useCallback(
    (note: string) => {
      if (noteTarget) setCellNote(noteTarget.habitId, noteTarget.date, note);
    },
    [noteTarget, setCellNote]
  );

  const handleFormSubmit = useCallback(
    async (data: { title: string; note?: string; icon?: string; color?: string }) => {
      await addHabit(data);
    },
    [addHabit]
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (deletingHabitId) {
      await removeHabit(deletingHabitId);
      setDeletingHabitId(null);
    }
  }, [deletingHabitId, removeHabit]);

  const handleGoToday = useCallback(() => {
    const now = new Date();
    setMonth(now.getMonth(), now.getFullYear());
  }, [setMonth]);

  const noteHabit = noteTarget
    ? habits.find((h) => h.id === noteTarget.habitId)
    : null;
  const noteCell = noteTarget
    ? cells[cellKey(noteTarget.habitId, noteTarget.date)]
    : null;
  const deletingHabit = habits.find((h) => h.id === deletingHabitId);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <MonthNavigator
            month={currentMonth}
            year={currentYear}
            onPrev={goPrevMonth}
            onNext={goNextMonth}
            onToday={handleGoToday}
          />
          <Button onClick={handleAddClick} className="gap-2" size="sm">
            <Plus className="h-4 w-4" />
            {t("addHabit")}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-emerald-500">
            <span className="text-[8px] text-white">&#10003;</span>
          </span>
          <span>{t("done")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-border bg-card">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          </span>
          <span>{t("flagged")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-4 w-4 rounded bg-muted/50" />
          <span>{t("empty")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5" />
          <span>{t("rightClickNote")}</span>
        </div>
      </div>

      <Card className="border-border/50 overflow-hidden">
        <CardContent className="p-0">
          {habitsLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded" />
              ))}
            </div>
          ) : (
            <MonthlyGrid
              habits={habits}
              month={currentMonth}
              year={currentYear}
              cells={cells}
              onToggleCell={handleToggleCell}
              onCellContext={handleCellContext}
            />
          )}
        </CardContent>
      </Card>

      <HabitFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        habitTitle={deletingHabit?.title ?? ""}
        onConfirm={handleDeleteConfirm}
      />

      <NoteDialog
        open={noteDialogOpen}
        onOpenChange={setNoteDialogOpen}
        habitTitle={noteHabit?.title ?? ""}
        date={noteTarget?.date ?? ""}
        currentNote={noteCell?.note ?? null}
        onSave={handleNoteSave}
      />
    </div>
  );
}
