import { useEffect, useState } from "react";
import { BellRing, Send } from "lucide-react";

import { NeuButton, NeuCard } from "./neu";
import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { bucketByExpiry, requestExpiryPermission, type PantryItem } from "@/lib/pantry-store";
import { loadDigest, saveDigest, todayKey, type DigestSettings } from "@/lib/premium-store";

/** 20. Smart notification digest — one daily nudge from expiry + taste. */
export function DigestCard({ pantry = [] }: { pantry?: PantryItem[] }) {
  const { t, lang } = useLang();
  const [settings, setSettings] = useState<DigestSettings>({
    enabled: false,
    hour: 18,
    lastSent: "",
  });

  useEffect(() => {
    setSettings(loadDigest());
  }, []);

  const update = (patch: Partial<DigestSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveDigest(next);
    return next;
  };

  const buckets = bucketByExpiry(pantry);
  const urgent = [...buckets.expired, ...buckets.today, ...buckets.soon].slice(0, 3);

  const message = () => {
    const names = urgent.map((i) => i.name).join(", ");
    if (!names) {
      return lang === "bn"
        ? "আজ কী রান্না করবেন? প্যান্ট্রি খুলে দেখুন।"
        : "What's cooking today? Open your pantry for ideas.";
    }
    return lang === "bn"
      ? `আজ ব্যবহার করুন: ${names} — রেসিপি দেখুন।`
      : `Use these today: ${names} — see recipe ideas.`;
  };

  const preview = async () => {
    haptic("tap");
    const ok = await requestExpiryPermission();
    const body = message();
    if (ok && typeof Notification !== "undefined") {
      new Notification(t("digest"), { body });
    } else {
      alert(body);
    }
    update({ lastSent: todayKey() });
  };

  return (
    <NeuCard className="mt-4">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-bold">
        <BellRing className="h-4 w-4 text-accent" /> {t("digest")}
      </h2>
      <p className="mb-3 text-xs text-muted-foreground">{t("digestHint")}</p>

      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-muted-foreground">{t("hour")}</span>
        <select
          value={settings.hour}
          onChange={(e) => update({ hour: Number(e.target.value) })}
          className="neu-inset rounded-2xl bg-background px-3 py-2 text-sm outline-none"
        >
          {Array.from({ length: 24 }, (_, h) => (
            <option key={h} value={h}>
              {String(h).padStart(2, "0")}:00
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <NeuButton
          size="sm"
          variant={settings.enabled ? "default" : "accent"}
          onClick={async () => {
            haptic("tap");
            if (!settings.enabled) await requestExpiryPermission();
            update({ enabled: !settings.enabled });
          }}
        >
          {settings.enabled ? t("disable") : t("enable")}
        </NeuButton>
        <NeuButton size="sm" onClick={preview}>
          <Send className="h-3.5 w-3.5" /> {t("sendNow")}
        </NeuButton>
      </div>

      {settings.enabled && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          {lang === "bn"
            ? `প্রতিদিন ${String(settings.hour).padStart(2, "0")}:00 এ রিমাইন্ডার`
            : `Daily reminder at ${String(settings.hour).padStart(2, "0")}:00`}
        </p>
      )}
    </NeuCard>
  );
}
