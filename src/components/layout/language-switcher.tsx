"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LOCALES = [
  { code: "vi" as const, label: "Tiếng Việt", flag: "VI" },
  { code: "en" as const, label: "English", flag: "EN" },
];

interface LanguageSwitcherProps {
  variant?: "compact" | "full";
}

export function LanguageSwitcher({ variant = "compact" }: LanguageSwitcherProps) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function switchLocale(newLocale: "vi" | "en") {
    router.replace(pathname, { locale: newLocale });
  }

  if (variant === "full") {
    return (
      <div className="flex gap-2">
        {LOCALES.map((loc) => (
          <Button
            key={loc.code}
            variant={locale === loc.code ? "default" : "outline"}
            size="sm"
            onClick={() => switchLocale(loc.code)}
            className="gap-2"
          >
            <span className="text-xs font-bold">{loc.flag}</span>
            {loc.label}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => switchLocale(locale === "vi" ? "en" : "vi")}
      className="relative h-9 w-9"
      title={locale === "vi" ? "Switch to English" : "Chuyển sang Tiếng Việt"}
    >
      <span className="text-xs font-bold">
        {locale === "vi" ? "VI" : "EN"}
      </span>
    </Button>
  );
}
