import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, Share2, Shuffle, Star, Upload, Users } from "lucide-react";

import { BottomSheet } from "./BottomSheet";
import { NeuButton } from "./neu";
import { supabase } from "@/integrations/supabase/client";
import { recipeSchema, type Recipe } from "@/lib/ai.functions";
import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";

type Row = {
  id: string;
  title: string;
  recipe: unknown;
  author_name: string | null;
  author_id: string;
  lang: string;
  rating_avg: number;
  rating_count: number;
  remix_count: number;
};

/** Community recipe sharing: browse, publish, remix and rate (moderated feed). */
export function CommunitySheet({
  open,
  onClose,
  current,
  userId,
  userEmail,
  onNeedSignIn,
  onOpenRecipe,
}: {
  open: boolean;
  onClose: () => void;
  current: Recipe | null;
  userId: string | null;
  userEmail?: string | null;
  onNeedSignIn: () => void;
  onOpenRecipe: (recipe: Recipe) => void;
}) {
  const { lang } = useLang();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from("community_recipes")
      .select("id,title,recipe,author_name,author_id,lang,rating_avg,rating_count,remix_count")
      .eq("is_public", true)
      .eq("moderation", "approved")
      .order("rating_avg", { ascending: false })
      .limit(30);
    setBusy(false);
    if (error) {
      setNote(error.message);
      return;
    }
    setRows((data ?? []) as Row[]);
  }, []);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const parse = (raw: unknown): Recipe | null => {
    const res = recipeSchema.safeParse(raw);
    return res.success ? res.data : null;
  };

  const publish = async () => {
    if (!current) return;
    if (!userId) {
      onNeedSignIn();
      return;
    }
    setBusy(true);
    setNote("");
    const { error } = await supabase.from("community_recipes").insert({
      author_id: userId,
      author_name: userEmail?.split("@")[0] ?? null,
      title: current.title,
      recipe: current as unknown as never,
      lang,
      moderation: "pending",
    });
    setBusy(false);
    if (error) {
      haptic("warn");
      setNote(error.message);
      return;
    }
    haptic("success");
    setNote(
      lang === "bn"
        ? "পাঠানো হয়েছে — মডারেশনে অনুমোদনের পর সবাই দেখতে পাবে।"
        : "Submitted — it appears in the feed once moderation approves it.",
    );
  };

  const remix = async (row: Row) => {
    const base = parse(row.recipe);
    if (!base) return;
    if (userId) {
      await supabase.from("community_recipes").insert({
        author_id: userId,
        author_name: userEmail?.split("@")[0] ?? null,
        title: `${row.title} (remix)`,
        recipe: base as unknown as never,
        lang,
        moderation: "pending",
        remixed_from: row.id,
      });
    }
    haptic("select");
    onOpenRecipe({ ...base, id: `${base.id || row.id}-remix` });
    onClose();
  };

  const rate = async (row: Row, stars: number) => {
    if (!userId) {
      onNeedSignIn();
      return;
    }
    const { error } = await supabase
      .from("community_recipe_ratings")
      .upsert({ recipe_id: row.id, user_id: userId, stars }, { onConflict: "recipe_id,user_id" });
    if (error) {
      setNote(error.message);
      return;
    }
    haptic("success");
    void load();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === "bn" ? "কমিউনিটি রেসিপি" : "Community recipes"}
    >
      <div className="mb-4 flex gap-2">
        <NeuButton size="sm" onClick={publish} disabled={!current || busy}>
          <Upload className="h-3.5 w-3.5" />
          {lang === "bn" ? "এই রেসিপি শেয়ার করুন" : "Share this recipe"}
        </NeuButton>
        <NeuButton size="sm" onClick={load} disabled={busy}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          {lang === "bn" ? "রিফ্রেশ" : "Refresh"}
        </NeuButton>
      </div>

      {!current && (
        <p className="mb-3 text-xs text-muted-foreground">
          {lang === "bn"
            ? "একটি রেসিপি খুলে রাখলে সেটিই শেয়ার করা যাবে।"
            : "Open a recipe first to share it."}
        </p>
      )}
      {note && <p className="mb-3 text-xs text-accent">{note}</p>}

      {rows.length === 0 && !busy ? (
        <p className="py-6 text-center text-xs text-muted-foreground">
          <Users className="mx-auto mb-2 h-5 w-5" />
          {lang === "bn"
            ? "এখনো অনুমোদিত কোনো কমিউনিটি রেসিপি নেই — প্রথমটা আপনিই দিন!"
            : "No approved community recipes yet — be the first to share one!"}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row.id} className="neu-raised rounded-3xl p-4">
              <h3 className="text-sm font-bold leading-snug">{row.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {row.author_name ?? (lang === "bn" ? "কেউ একজন" : "Someone")} ·{" "}
                {row.rating_count > 0
                  ? `★ ${Number(row.rating_avg).toFixed(1)} (${row.rating_count})`
                  : lang === "bn"
                    ? "রেটিং নেই"
                    : "no ratings"}
                {row.remix_count > 0 && ` · ${row.remix_count} remix`}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => rate(row, s)}
                      aria-label={`${s} star`}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          s <= Math.round(Number(row.rating_avg))
                            ? "fill-accent text-accent"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </span>
                <span className="flex gap-2">
                  <NeuButton
                    size="sm"
                    onClick={() => {
                      const base = parse(row.recipe);
                      if (base) {
                        onOpenRecipe(base);
                        onClose();
                      }
                    }}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {lang === "bn" ? "দেখুন" : "Open"}
                  </NeuButton>
                  <NeuButton size="sm" onClick={() => remix(row)}>
                    <Shuffle className="h-3.5 w-3.5" />
                    {lang === "bn" ? "রিমিক্স" : "Remix"}
                  </NeuButton>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </BottomSheet>
  );
}
