import { useEffect, useState } from "react";
import { Lightbulb, X } from "lucide-react";

import { NeuButton, NeuCard } from "./neu";
import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { loadKitchen, saveKitchen, type KitchenSettings } from "@/lib/premium-store";

type WakeLock = { release: () => Promise<void> };

/**
 * 11. Kitchen mode — larger text + screen stays awake while cooking.
 *
 * Applies a `kitchen-mode` class on <html> so large-text styling is global,
 * and holds a screen wake lock where the browser supports it.
 */
export function KitchenModeToggle() {
  const { t } = useLang();
  const [on, setOn] = useState(false);
  const [settings, setSettings] = useState<KitchenSettings>({ large: true, keepAwake: true });

  useEffect(() => {
    setSettings(loadKitchen());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("kitchen-mode", on && settings.large);
    return () => root.classList.remove("kitchen-mode");
  }, [on, settings.large]);

  useEffect(() => {
    if (!on || !settings.keepAwake) return;
    let lock: WakeLock | null = null;
    let cancelled = false;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLock> };
    };
    void nav.wakeLock
      ?.request("screen")
      .then((l) => {
        if (cancelled) void l.release();
        else lock = l;
      })
      .catch(() => {
        /* permission denied or unsupported */
      });
    return () => {
      cancelled = true;
      void lock?.release();
    };
  }, [on, settings.keepAwake]);

  const update = (patch: Partial<KitchenSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveKitchen(next);
  };

  return (
    <NeuCard className="mt-4">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-bold">
        <Lightbulb className="h-4 w-4 text-accent" /> {t("kitchenMode")}
      </h2>
      <p className="mb-3 text-xs text-muted-foreground">{t("kitchenModeHint")}</p>

      <div className="mb-3 flex flex-col gap-2">
        {(
          [
            ["large", t("largeText")],
            ["keepAwake", t("keepAwake")],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => update({ [key]: !settings[key] })}
            className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium ${
              settings[key] ? "neu-inset text-accent" : "neu-raised text-foreground"
            }`}
          >
            {label}
            <span className="text-xs">{settings[key] ? "✓" : "—"}</span>
          </button>
        ))}
      </div>

      <NeuButton
        variant={on ? "default" : "accent"}
        size="lg"
        onClick={() => {
          haptic("tap");
          setOn((v) => !v);
        }}
      >
        {on ? (
          <>
            <X className="h-4 w-4" /> {t("exitKitchen")}
          </>
        ) : (
          <>
            <Lightbulb className="h-4 w-4" /> {t("kitchenMode")}
          </>
        )}
      </NeuButton>
    </NeuCard>
  );
}
