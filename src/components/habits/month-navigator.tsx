"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { vi, enUS } from "date-fns/locale";

interface MonthNavigatorProps {
  month: number;
  year: number;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function MonthNavigator({
  month,
  year,
  onPrev,
  onNext,
  onToday,
}: MonthNavigatorProps) {
  const locale = useLocale();
  const t = useTranslations("common");
  const dateLocale = locale === "vi" ? vi : enUS;

  const label = format(new Date(year, month, 1), "MMMM yyyy", {
    locale: dateLocale,
  });

  const now = new Date();
  const isCurrentMonth =
    month === now.getMonth() && year === now.getFullYear();

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="icon"
        className="h-9 w-9"
        onClick={onPrev}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex min-w-[180px] items-center justify-center gap-2">
        <CalendarDays className="h-5 w-5 text-primary" />
        <span className="text-lg font-semibold capitalize">{label}</span>
      </div>

      <Button
        variant="outline"
        size="icon"
        className="h-9 w-9"
        onClick={onNext}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {!isCurrentMonth && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onToday}
          className="ml-2 text-xs"
        >
          {t("today")}
        </Button>
      )}
    </div>
  );
}
