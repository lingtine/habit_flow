"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHabits } from "@/hooks/use-habits";
import { useCells } from "@/hooks/use-cells";
import { getTodayStats, getStreakCount } from "@/lib/mock-data";
import { HABIT_COLORS, cellKey } from "@/lib/types";
import { HabitIconComponent } from "@/components/habits/habit-icon";
import { format } from "date-fns";
import { useMounted } from "@/hooks/use-mounted";
import {
  ListChecks,
  CheckCircle2,
  Flame,
  TrendingUp,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Link } from "@/i18n/navigation";

export default function OverviewPage() {
  const t = useTranslations("dashboard");
  const th = useTranslations("habits");
  const mounted = useMounted();

  const { habits, loading: habitsLoading } = useHabits();
  const { cells } = useCells();

  const isReady = mounted && !habitsLoading;

  const todayStats = isReady
    ? getTodayStats(habits, cells)
    : { doneCount: 0, totalCount: 0, flaggedCount: 0 };
  const activeStreaks = isReady ? getStreakCount(habits, cells) : 0;
  const completionRate =
    habits.length > 0
      ? Math.round((todayStats.doneCount / habits.length) * 100)
      : 0;

  const today = mounted ? format(new Date(), "yyyy-MM-dd") : "";

  const SUMMARY_CARDS = [
    {
      key: "total",
      label: t("activeHabits"),
      icon: ListChecks,
      color: "text-primary",
      bgColor: "bg-primary/10",
      value: isReady ? String(habits.length) : "-",
    },
    {
      key: "today",
      label: t("doneToday"),
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      value: isReady ? `${todayStats.doneCount}/${habits.length}` : "-",
    },
    {
      key: "streaking",
      label: t("onStreak"),
      icon: Flame,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      value: isReady ? String(activeStreaks) : "-",
    },
    {
      key: "completion",
      label: t("todaysRate"),
      icon: TrendingUp,
      color: "text-sky-500",
      bgColor: "bg-sky-500/10",
      value: isReady ? `${completionRate}%` : "-",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <Card
            key={card.key}
            className="border-border/50 transition-all hover:shadow-md hover:-translate-y-0.5"
          >
            <CardContent className="flex items-center gap-4 p-5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.bgColor}`}
              >
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-3xl font-bold">{card.value}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">{t("todaysHabits")}</CardTitle>
          <Link href="/habits">
            <Button variant="ghost" size="sm" className="gap-1 text-xs">
              {t("viewGrid")} <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {!isReady ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : habits.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p>{th("empty")}</p>
            </div>
          ) : (
            <div className="stagger-children space-y-2">
              {habits.map((habit) => {
                const cell = cells[cellKey(habit.id, today)];
                const status = cell?.status ?? "empty";
                const accentColor =
                  HABIT_COLORS[habit.color as keyof typeof HABIT_COLORS] ??
                  "#6366f1";

                return (
                  <div
                    key={habit.id}
                    className="flex items-center gap-3 rounded-xl border border-border/50 p-3 transition-all hover:bg-accent/50 hover:shadow-sm"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: accentColor + "20" }}
                    >
                      <HabitIconComponent
                        icon={habit.icon}
                        className="h-5 w-5"
                        style={{ color: accentColor }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{habit.title}</p>
                      {habit.note && (
                        <p className="text-xs text-muted-foreground">
                          {habit.note}
                        </p>
                      )}
                    </div>
                    {status === "done" && (
                      <Badge className="bg-emerald-500 hover:bg-emerald-600">
                        {th("done")}
                      </Badge>
                    )}
                    {status === "flagged" && (
                      <Badge
                        variant="outline"
                        className="border-red-300 text-red-500"
                      >
                        <AlertCircle className="mr-1 h-3 w-3" />
                        {th("flagged")}
                      </Badge>
                    )}
                    {status === "empty" && (
                      <Badge variant="outline">{th("pending")}</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {isReady && todayStats.flaggedCount > 0 && (
        <Card className="border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
              <AlertCircle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-medium">
                {t("flaggedAlert", { count: todayStats.flaggedCount })}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("flaggedAlertDesc")}
              </p>
            </div>
            <Link href="/habits" className="ml-auto">
              <Button variant="outline" size="sm">
                {t("viewGrid")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
