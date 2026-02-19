"use client";

import {
  Activity,
  BookOpen,
  Brain,
  Coffee,
  Dumbbell,
  Flame,
  Heart,
  Music,
  Pencil,
  Rocket,
  Sun,
  Target,
  Trophy,
  Zap,
  type LucideProps,
} from "lucide-react";
import { type HabitIcon } from "@/lib/types";

const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  activity: Activity,
  "book-open": BookOpen,
  brain: Brain,
  coffee: Coffee,
  dumbbell: Dumbbell,
  flame: Flame,
  heart: Heart,
  music: Music,
  pencil: Pencil,
  rocket: Rocket,
  sun: Sun,
  target: Target,
  trophy: Trophy,
  zap: Zap,
};

interface HabitIconComponentProps extends LucideProps {
  icon: string | null;
}

export function HabitIconComponent({ icon, ...props }: HabitIconComponentProps) {
  const IconComp = ICON_MAP[icon ?? "flame"] ?? Flame;
  return <IconComp {...props} />;
}
