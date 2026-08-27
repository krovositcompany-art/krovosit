import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ImageIcon, Sparkles } from "lucide-react";

import { NeuButton, NeuCard } from "./neu";
import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { generateCover } from "@/lib/premium.functions";
import { loadCovers, saveCover } from "@/lib/premium-store";

/** 10. AI-generated cover image, cached per recipe so a repeat view is free. */
export function CoverImage({
  recipeId,
  title,
  subtitle = "",
}: {
  recipeId: string;
  title: string;
  subtitle?: string;
}) {
  const { t } = useLang();
  const cover = useServerFn(generateCover);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setUrl(loadCovers()[recipeId] ?? "");
    setError(false);
  }, [recipeId]);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setError(false);
    haptic("tap");
    try {
      const res = await cover({ data: { title, subtitle } });
      saveCover(recipeId, res.dataUrl);
      setUrl(res.dataUrl);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  if (url) {
    return (
      <div className="neu-raised mb-5 overflow-hidden rounded-3xl">
        <img src={url} alt={title} className="aspect-square w-full object-cover" loading="lazy" />
      </div>
    );
  }

  return (
    <NeuCard className="mb-5">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-bold">
        <ImageIcon className="h-4 w-4 text-accent" /> {t("coverImage")}
      </h2>
      <NeuButton size="sm" className="mt-2" onClick={run} disabled={busy}>
        <Sparkles className="h-3.5 w-3.5" />
        {busy ? t("generating") : t("generateCoverBtn")}
      </NeuButton>
      {error && <p className="mt-3 text-xs text-destructive">{t("errorGeneric")}</p>}
    </NeuCard>
  );
}
