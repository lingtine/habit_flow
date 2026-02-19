"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  format,
  getDaysInMonth,
  isAfter,
  startOfDay,
  getDay,
} from "date-fns";
import { vi, enUS } from "date-fns/locale";
import { Habit, CellData, cellKey } from "@/lib/types";
import { CellButton, StatusCell } from "./cell-button";
import { HabitIconComponent } from "./habit-icon";
import { HABIT_COLORS } from "@/lib/types";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";

interface MonthlyGridProps {
  habits: Habit[];
  month: number;
  year: number;
  cells: Record<string, CellData>;
  onToggleCell: (habitId: string, date: string) => void;
  onCellContext: (habitId: string, date: string) => void;
}

export function MonthlyGrid({
  habits,
  month,
  year,
  cells,
  onToggleCell,
  onCellContext,
}: MonthlyGridProps) {
  const locale = useLocale();
  const t = useTranslations("habits");
  const mounted = useMounted();
  const dateLocale = locale === "vi" ? vi : enUS;

  const todayStr = mounted ? format(startOfDay(new Date()), "yyyy-MM-dd") : "";

  const days = useMemo(() => {
    const count = getDaysInMonth(new Date(year, month));
    const now = mounted ? startOfDay(new Date()) : new Date(year, month, 1);
    return Array.from({ length: count }, (_, i) => {
      const date = new Date(year, month, i + 1);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayOfWeek = getDay(date);
      const isFuture = mounted ? isAfter(startOfDay(date), now) : false;
      const isCurrentDay = mounted ? dateStr === todayStr : false;
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const dayName = format(date, "EEE", { locale: dateLocale });
      return {
        day: i + 1,
        dateStr,
        dayOfWeek,
        isFuture,
        isCurrentDay,
        isWeekend,
        dayName,
      };
    });
  }, [month, year, todayStr, mounted, dateLocale]);

  function getCell(habitId: string, date: string): CellData {
    return cells[cellKey(habitId, date)] ?? { status: "empty", note: null };
  }

  function getRowStatus(dateStr: string, isFuture: boolean) {
    if (isFuture) return { allDone: false, anyFlagged: false, isEmpty: true };

    let allDone = habits.length > 0;
    let anyFlagged = false;
    let anyActivity = false;

    for (const h of habits) {
      const cell = getCell(h.id, dateStr);
      if (cell.status !== "done") allDone = false;
      if (cell.status === "flagged") anyFlagged = true;
      if (cell.status !== "empty") anyActivity = true;
    }

    return { allDone, anyFlagged, isEmpty: !anyActivity };
  }

  if (!mounted) {
    return (
      <div className="space-y-2 p-4">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="w-full">
      <div className="min-w-fit">
        <table className="w-full border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="sticky left-0 z-20 bg-card px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("day")}
              </th>
              {habits.map((habit) => {
                const accentColor =
                  HABIT_COLORS[habit.color as keyof typeof HABIT_COLORS] ??
                  "#6366f1";
                return (
                  <th key={habit.id} className="px-2 py-3 text-center">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex flex-col items-center gap-1.5">
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{ backgroundColor: accentColor + "18" }}
                          >
                            <HabitIconComponent
                              icon={habit.icon}
                              className="h-4 w-4"
                              style={{ color: accentColor }}
                            />
                          </div>
                          <span className="max-w-[60px] truncate text-[10px] font-medium text-muted-foreground">
                            {habit.title}
                          </span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="font-medium">{habit.title}</p>
                        {habit.note && (
                          <p className="text-xs text-muted-foreground">
                            {habit.note}
                          </p>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  </th>
                );
              })}
              <th className="px-2 py-3 text-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <span className="text-xs font-bold text-muted-foreground">
                      {t("all")}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {t("status")}
                  </span>
                </div>
              </th>
            </tr>
          </thead>

          <tbody>
            {days.map((d, idx) => {
              const rowStatus = getRowStatus(d.dateStr, d.isFuture);

              return (
                <tr
                  key={d.dateStr}
                  className={cn(
                    "group transition-colors",
                    d.isCurrentDay && "bg-primary/5",
                    d.isWeekend && !d.isCurrentDay && "bg-muted/30",
                    !d.isFuture &&
                      !d.isCurrentDay &&
                      !d.isWeekend &&
                      "hover:bg-accent/50",
                    rowStatus.allDone && "animate-row-complete"
                  )}
                  style={{ animationDelay: `${idx * 10}ms` }}
                >
                  <td
                    className={cn(
                      "sticky left-0 z-10 border-b border-border/40 bg-card px-4 py-2",
                      d.isCurrentDay && "bg-primary/5"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                          d.isCurrentDay
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground"
                        )}
                      >
                        {d.day}
                      </span>
                      <span
                        className={cn(
                          "text-xs capitalize",
                          d.isCurrentDay
                            ? "font-semibold text-primary"
                            : "text-muted-foreground",
                          d.isWeekend && "text-muted-foreground/60"
                        )}
                      >
                        {d.dayName}
                      </span>
                    </div>
                  </td>

                  {habits.map((habit) => {
                    const cell = getCell(habit.id, d.dateStr);
                    return (
                      <td
                        key={habit.id}
                        className="border-b border-border/40 px-2 py-2 text-center"
                      >
                        <div className="flex justify-center">
                          <CellButton
                            status={cell.status}
                            note={cell.note}
                            isToday={d.isCurrentDay}
                            isFuture={d.isFuture}
                            onClick={() => onToggleCell(habit.id, d.dateStr)}
                            onContextMenu={() =>
                              onCellContext(habit.id, d.dateStr)
                            }
                          />
                        </div>
                      </td>
                    );
                  })}

                  <td className="border-b border-border/40 px-2 py-2 text-center">
                    <div className="flex justify-center">
                      <StatusCell
                        allDone={rowStatus.allDone}
                        anyFlagged={rowStatus.anyFlagged}
                        isEmpty={rowStatus.isEmpty}
                        isFuture={d.isFuture}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
