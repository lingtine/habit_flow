"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { HABIT_COLORS, HABIT_ICONS, HabitWithStats } from "@/lib/types";
import { HabitIconComponent } from "./habit-icon";
import { cn } from "@/lib/utils";

const habitSchema = z.object({
  title: z.string().min(1).max(100),
  note: z.string().max(500).optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

type HabitFormValues = z.infer<typeof habitSchema>;

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: HabitWithStats | null;
  onSubmit: (data: HabitFormValues) => void;
}

export function HabitFormDialog({
  open,
  onOpenChange,
  habit,
  onSubmit,
}: HabitFormDialogProps) {
  const t = useTranslations("form");
  const isEditing = !!habit;

  const form = useForm<HabitFormValues>({
    resolver: zodResolver(habitSchema),
    defaultValues: {
      title: habit?.title ?? "",
      note: habit?.note ?? "",
      icon: habit?.icon ?? "flame",
      color: habit?.color ?? "indigo",
    },
  });

  const selectedIcon = form.watch("icon");
  const selectedColor = form.watch("color");

  function handleSubmit(data: HabitFormValues) {
    onSubmit(data);
    form.reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t("editHabit") : t("newHabit")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">{t("titleLabel")}</Label>
            <Input
              id="title"
              placeholder={t("titlePlaceholder")}
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{t("titleRequired")}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">{t("noteLabel")}</Label>
            <Textarea
              id="note"
              placeholder={t("notePlaceholder")}
              rows={2}
              {...form.register("note")}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("colorLabel")}</Label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(HABIT_COLORS).map(([name, hex]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => form.setValue("color", name)}
                  className={cn(
                    "h-8 w-8 rounded-full transition-all",
                    selectedColor === name
                      ? "ring-2 ring-offset-2 ring-offset-background"
                      : "hover:scale-110"
                  )}
                  style={{
                    backgroundColor: hex,
                    ...(selectedColor === name ? { ringColor: hex } : {}),
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("iconLabel")}</Label>
            <div className="flex flex-wrap gap-2">
              {HABIT_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => form.setValue("icon", iconName)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg border transition-all",
                    selectedIcon === iconName
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/50"
                  )}
                >
                  <HabitIconComponent icon={iconName} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("cancel")}
            </Button>
            <Button type="submit">
              {isEditing ? t("save") : t("create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
