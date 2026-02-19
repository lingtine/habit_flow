"use client";

import { useTranslations } from "next-intl";
import { useAuth } from "@/lib/firebase/auth-context";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { User, Bell, Shield, Palette, Languages } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

export default function SettingsPage() {
  const t = useTranslations("settings");
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-6 lg:max-w-2xl">
        {/* Profile */}
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">{t("profile")}</CardTitle>
                <CardDescription>{t("profileDesc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">{t("displayName")}</Label>
                <Input
                  id="name"
                  placeholder="Your name"
                  defaultValue={user?.displayName ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue={user?.email ?? ""}
                  disabled
                />
              </div>
            </div>
            <Button size="sm">{t("saveChanges")}</Button>
          </CardContent>
        </Card>

        {/* Language */}
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10">
                <Languages className="h-5 w-5 text-sky-500" />
              </div>
              <div>
                <CardTitle className="text-base">{t("language")}</CardTitle>
                <CardDescription>{t("languageDesc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <LanguageSwitcher variant="full" />
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Bell className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {t("notifications")}
                </CardTitle>
                <CardDescription>{t("notificationsDesc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dailyReminders")}</p>
                <p className="text-xs text-muted-foreground">
                  {t("dailyRemindersDesc")}
                </p>
              </div>
              <Switch />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("streakAlerts")}</p>
                <p className="text-xs text-muted-foreground">
                  {t("streakAlertsDesc")}
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                <Palette className="h-5 w-5 text-violet-500" />
              </div>
              <div>
                <CardTitle className="text-base">{t("appearance")}</CardTitle>
                <CardDescription>{t("appearanceDesc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("compactMode")}</p>
                <p className="text-xs text-muted-foreground">
                  {t("compactModeDesc")}
                </p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Shield className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <CardTitle className="text-base">{t("security")}</CardTitle>
                <CardDescription>{t("securityDesc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" size="sm">
              {t("changePassword")}
            </Button>
            <Separator />
            <Button variant="destructive" size="sm">
              {t("deleteAccount")}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
