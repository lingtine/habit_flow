"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { CellStatus } from "@/lib/types";
import { Check, AlertCircle, MessageSquare } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CellButtonProps {
  status: CellStatus;
  note: string | null;
  isToday: boolean;
  isFuture: boolean;
  onClick: () => void;
  onContextMenu: () => void;
}

export function CellButton({
  status,
  note,
  isToday,
  isFuture,
  onClick,
  onContextMenu,
}: CellButtonProps) {
  const [animClass, setAnimClass] = useState("");

  const handleClick = useCallback(() => {
    if (isFuture) return;

    if (status === "empty") setAnimClass("animate-cell-pop");
    else if (status === "done") setAnimClass("animate-cell-flag");
    else setAnimClass("animate-cell-remove");

    onClick();

    setTimeout(() => setAnimClass(""), 400);
  }, [status, onClick, isFuture]);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      if (!isFuture) onContextMenu();
    },
    [isFuture, onContextMenu]
  );

  const content = (
    <button
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      disabled={isFuture}
      className={cn(
        "group relative flex h-8 w-8 items-center justify-center rounded-md transition-all",
        isFuture && "cursor-not-allowed opacity-30",
        !isFuture && "cursor-pointer hover:scale-110 active:scale-95",
        isToday && status === "empty" && "ring-2 ring-primary/40",
        status === "empty" && !isFuture && "bg-muted/50 hover:bg-muted",
        status === "done" && "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30",
        status === "flagged" && "bg-card border border-border",
        animClass
      )}
    >
      {status === "done" && <Check className="h-4 w-4" strokeWidth={3} />}
      {status === "flagged" && (
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
      )}
      {note && status !== "empty" && (
        <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-amber-500">
          <MessageSquare className="h-1.5 w-1.5 text-white" />
        </span>
      )}
    </button>
  );

  if (note && !isFuture) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="top" className="max-w-48">
          <p className="text-xs">{note}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

/** Auto-computed status cell for the last column */
interface StatusCellProps {
  allDone: boolean;
  anyFlagged: boolean;
  isEmpty: boolean;
  isFuture: boolean;
}

export function StatusCell({
  allDone,
  anyFlagged,
  isEmpty,
  isFuture,
}: StatusCellProps) {
  if (isFuture || isEmpty) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-md opacity-30">
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
      </div>
    );
  }

  if (anyFlagged) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
      </div>
    );
  }

  if (allDone) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500 shadow-sm shadow-emerald-500/30">
        <Check className="h-4 w-4 text-white" strokeWidth={3} />
      </div>
    );
  }

  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted/50">
      <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
    </div>
  );
}
