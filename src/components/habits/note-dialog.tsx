"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessageSquare } from "lucide-react";

interface NoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habitTitle: string;
  date: string;
  currentNote: string | null;
  onSave: (note: string) => void;
}

export function NoteDialog({
  open,
  onOpenChange,
  habitTitle,
  date,
  currentNote,
  onSave,
}: NoteDialogProps) {
  const t = useTranslations("note");
  const [note, setNote] = useState(currentNote ?? "");

  useEffect(() => {
    if (open) setNote(currentNote ?? "");
  }, [open, currentNote]);

  function handleSave() {
    onSave(note);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10">
            <MessageSquare className="h-6 w-6 text-amber-500" />
          </div>
          <DialogTitle className="text-center">{t("title")}</DialogTitle>
          <DialogDescription className="text-center">
            <span className="font-medium text-foreground">{habitTitle}</span>
            {" "}&mdash; {date}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="cell-note">{t("label")}</Label>
          <Textarea
            id="cell-note"
            placeholder={t("placeholder")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            autoFocus
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={handleSave}>{t("save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
