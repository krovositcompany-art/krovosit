import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  ChefHat,
  Clock,
  Link2,
  Plus,
  Receipt,
  Sparkles,
  SlidersHorizontal,
  Users,
  X,
  Zap,
} from "lucide-react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Onboarding } from "@/components/Onboarding";
import { RecipeDetail } from "@/components/RecipeDetail";
import { NeuButton, NeuCard, NeuInput } from "@/components/neu";
import { CameraCapture } from "@/components/CameraCapture";
import { VoiceInput } from "@/components/VoiceInput";
import { InputFab, type InputMode } from "@/components/InputFab";
import { generateRecipes, type Recipe } from "@/lib/ai.functions";
import { matchDbRecipes, timePrefToMinutes, type Filters } from "@/lib/matching";
import { LanguageProvider, useLang } from "@/lib/i18n";
import { loadPrefs, savePrefs, type Prefs } from "@/lib/prefs";
import { ImportSheet } from "@/components/ImportSheet";
import { ReceiptScanSheet } from "@/components/ReceiptScanSheet";
import { ExpiryPanel } from "@/components/ExpiryPanel";
import { CommunitySheet } from "@/components/CommunitySheet";
import { SignInSheet } from "@/components/SignInSheet";
import { WastePartnerCard } from "@/components/WastePartnerCard";
import { GuestBadge } from "@/components/GuestBadge";
import { GroceryListPanel } from "@/components/GroceryListPanel";
import { UseItUpCard } from "@/components/UseItUpCard";
import { StreakBadges } from "@/components/StreakBadges";
import { DigestCard } from "@/components/DigestCard";
import { OfflineRecipes } from "@/components/OfflineRecipes";
import { KitchenModeToggle } from "@/components/KitchenModeToggle";

import { supabase } from "@/integrations/supabase/client";
import {
  bucketByExpiry,
  loadPantry,
  makeItem,
  notifyExpiring,
  savePantry,
  type PantryItem,
} from "@/lib/pantry-store";
import type { ScannedItem } from "@/lib/recipe-schema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Pantry AI — Zero-waste recipes from your kitchen" },
      {
        name: "description",
        content:
          "Turn the ingredients you already have into personalized, zero-waste recipes in Bengali or English, with an AI assistant inside every recipe.",
      },
      { property: "og:title", content: "Smart Pantry AI — Zero-waste recipes from your kitchen" },
      {
        property: "og:description",
        content:
          "Personalized, regionally-adapted recipes from whatever is in your pantry, with an in-recipe AI cooking assistant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <LanguageProvider>
      <App />
    </LanguageProvider>
  ),
});

const seedsBn = ["আলু", "ডিম", "পালং শাক", "পেঁয়াজ", "মুরগি", "টমেটো", "ভাত", "মসুর ডাল"];
const seedsEn = ["Potato", "Egg", "Spinach", "Onion", "Chicken", "Tomato", "Rice", "Lentils"];

function App() {
  const { t, lang } = useLang();
  const generate = useServerFn(generateRecipes);
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({});
  const [items, setItems] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [active, setActive] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [sheet, setSheet] = useState<InputMode | null>(null);
  const [extraSheet, setExtraSheet] = useState<
    "import" | "receipt" | "community" | "signin" | null
  >(null);
  const [pantry, setPantry] = useState<PantryItem[]>([]);
  const [session, setSession] = useState<{ id: string; email: string | null } | null>(null);
  const [genMs, setGenMs] = useState<number | null>(null);

  useEffect(() => {
    setPrefs(loadPrefs());
    setPantry(loadPantry());
    setReady(true);
  }, []);

  useEffect(() => {
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (alive && data.session?.user) {
        setSession({ id: data.session.user.id, email: data.session.user.email ?? null });
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s?.user ? { id: s.user.id, email: s.user.email ?? null } : null);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  /** Keep the tracked pantry in sync and nudge about anything expiring. */
  const trackItems = (entries: { name: string; quantity?: string; expiresOn?: string; source: PantryItem["source"] }[]) => {
    setPantry((prev) => {
      const next = [...prev];
      for (const e of entries) {
        if (next.some((p) => p.name === e.name)) continue;
        next.push(
          makeItem(e.name, {
            source: e.source,
            ...(e.quantity ? { quantity: e.quantity } : {}),
            ...(e.expiresOn ? { expiresOn: e.expiresOn } : {}),
          }),
        );
      }
      savePantry(next);
      notifyExpiring(next, lang);
      return next;
    });
  };

  const finishOnboarding = (p: Prefs) => {
    savePrefs(p);
    setPrefs(p);
  };

  const add = (value: string) => {
    const v = value.trim();
    if (!v || items.includes(v)) return;
    setItems([...items, v]);
    trackItems([{ name: v, source: "text" }]);
    setDraft("");
  };

  const addMany = (values: string[]) => {
    setItems((prev) => {
      const next = [...prev];
      for (const value of values) {
        const v = value.trim();
        if (v && !next.includes(v)) next.push(v);
      }
      return next;
    });
    trackItems(values.map((v) => ({ name: v.trim(), source: "camera" as const })).filter((v) => v.name));
  };

  const openInput = (mode: InputMode) => {
    if (mode === "text") {
      const el = document.getElementById("pantry-input");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLInputElement | null)?.focus();
      return;
    }
    setSheet(mode);
  };


  const run = async () => {
    if (items.length === 0 || loading) return;
    setLoading(true);
    setError(false);
    setGenMs(null);
    const startedAt = Date.now();

    // 1) Pre-built authentic Bengali recipe database first — instant, correctly named.
    const filters: Filters = {
      ...(prefs.spice ? { spice: prefs.spice } : {}),
      ...(prefs.diet ? { diet: prefs.diet } : {}),
      ...(prefs.country ? { country: prefs.country } : {}),
      ...(timePrefToMinutes(prefs.time) ? { maxMinutes: timePrefToMinutes(prefs.time)! } : {}),
    };
    const dbMatches = matchDbRecipes(items, lang, filters, 3).map((m) => m.recipe);
    if (dbMatches.length > 0) {
      setRecipes(dbMatches);
      setGenMs(Date.now() - startedAt);
    }

    // 2) AI fills in the rest (and is the only source when the DB has < 2 matches).
    try {
      const res = await generate({
        data: {
          ingredients: items,
          lang,
          prefs: {
            ...(prefs.country ? { country: prefs.country } : {}),
            ...(prefs.spice ? { spice: prefs.spice } : {}),
            ...(prefs.salt ? { salt: prefs.salt } : {}),
            ...(prefs.diet ? { diet: prefs.diet } : {}),
            ...(prefs.time ? { time: prefs.time } : {}),
          },
        },
      });
      const titles = new Set(dbMatches.map((r) => r.title.trim()));
      const extra = res.filter((r) => !titles.has(r.title.trim()));
      setRecipes([...dbMatches, ...extra].slice(0, 5));
      setGenMs(Date.now() - startedAt);
    } catch {
      if (dbMatches.length < 2) setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (!ready) return <div className="min-h-screen bg-background" />;

  return (
    <div className="min-h-screen bg-background">
      <LanguageToggle />
      {!prefs.onboarded ? (
        <Onboarding onDone={finishOnboarding} />
      ) : active ? (
        <RecipeDetail
          recipe={active}
          onBack={() => setActive(null)}
          pantry={items}
          onRecipe={(r) => {
            setRecipes((prev) => [r, ...prev]);
            setActive(r);
          }}
        />
      ) : (
        <div className="mx-auto w-full max-w-md px-5 pb-20 pt-20">
          <div key={lang} className="lang-fade mb-6 flex items-center gap-3">
            <div className="neu-raised flex h-12 w-12 items-center justify-center rounded-2xl text-accent">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">{t("appName")}</h1>
              <p className="text-xs text-muted-foreground">{t("tagline")}</p>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <GuestBadge email={session?.email ?? null} onSignIn={() => setExtraSheet("signin")} />
          </div>

          <NeuCard>
            <h2 className="mb-1 text-base font-bold">{t("ingredientsTitle")}</h2>
            <p className="mb-4 text-xs text-muted-foreground">{t("ingredientsHint")}</p>
            <div className="flex items-center gap-2">
              <NeuInput
                id="pantry-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && add(draft)}
                placeholder={lang === "bn" ? "যেমন: আলু, ডিম" : "e.g. potato, egg"}
              />
              <button
                onClick={() => add(draft)}
                aria-label={t("add")}
                className="neu-raised neu-press flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {items.map((i) => (
                  <span
                    key={i}
                    className="neu-inset pop-in flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-medium"
                  >
                    {i}
                    <button
                      onClick={() => setItems(items.filter((x) => x !== i))}
                      aria-label={`remove ${i}`}
                    >
                      <X className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <p className="mt-5 mb-2 text-xs font-semibold text-muted-foreground">
              {t("suggestions")}
            </p>
            <div className="flex flex-wrap gap-2">
              {(lang === "bn" ? seedsBn : seedsEn).map((s) => (
                <button
                  key={s}
                  onClick={() => add(s)}
                  className="neu-raised neu-press rounded-2xl px-3 py-2 text-xs"
                >
                  {s}
                </button>
              ))}
            </div>
          </NeuCard>

          <UseItUpCard items={pantry} onUse={(name) => add(name)} />

          <StreakBadges />



          <div className="mt-6 flex flex-col gap-3">
            <NeuButton variant="accent" size="lg" onClick={run} disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? t("generating") : t("generate")}
            </NeuButton>
            <NeuButton
              size="sm"
              className="self-center"
              onClick={() => setPrefs({ ...prefs, onboarded: false })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> {t("editPrefs")}
            </NeuButton>
            <div className="grid grid-cols-3 gap-2">
              <NeuButton size="sm" onClick={() => setExtraSheet("import")}>
                <Link2 className="h-3.5 w-3.5" />
                {lang === "bn" ? "লিংক" : "Link"}
              </NeuButton>
              <NeuButton size="sm" onClick={() => setExtraSheet("receipt")}>
                <Receipt className="h-3.5 w-3.5" />
                {lang === "bn" ? "রসিদ" : "Receipt"}
              </NeuButton>
              <NeuButton size="sm" onClick={() => setExtraSheet("community")}>
                <Users className="h-3.5 w-3.5" />
                {lang === "bn" ? "কমিউনিটি" : "Community"}
              </NeuButton>
            </div>
          </div>

          {genMs !== null && (
            <p className="pop-in mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Zap className={`h-3.5 w-3.5 ${genMs <= 2000 ? "text-accent" : "text-amber-600"}`} />
              {lang === "bn"
                ? `${(genMs / 1000).toFixed(1)} সেকেন্ডে তৈরি${genMs <= 2000 ? " · লক্ষ্য পূরণ" : ""}`
                : `Generated in ${(genMs / 1000).toFixed(1)}s${genMs <= 2000 ? " · under target" : ""}`}
            </p>
          )}

          {error && (
            <p className="mt-5 text-center text-xs text-destructive">{t("errorGeneric")}</p>
          )}

          {loading && (
            <div className="mt-7 flex flex-col gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="neu-raised h-28 animate-pulse rounded-3xl bg-background" />
              ))}
            </div>
          )}

          {!loading && recipes.length > 0 && (
            <div className="mt-7">
              <h2 className="mb-3 text-sm font-bold">{t("recipes")}</h2>
              <div className="flex flex-col gap-4">
                {recipes.map((r) => (
                  <button key={r.id} onClick={() => setActive(r)} className="text-left">
                    <NeuCard className="transition-transform active:scale-[0.99]">
                      <h3 className="text-base font-bold leading-snug">{r.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {r.subtitle}
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-xs">
                        <span className="neu-inset flex items-center gap-1.5 rounded-2xl px-3 py-1.5">
                          <Clock className="h-3.5 w-3.5 text-accent" />
                          {r.timeMinutes} {t("minutes")}
                        </span>
                        <span className="text-muted-foreground">
                          {t("utilization")} {Math.round(r.utilization)}%
                        </span>
                      </div>
                      <div className="neu-inset mt-3 h-2 overflow-hidden rounded-full">
                        <div
                          className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
                          style={{ width: `${Math.min(100, r.utilization)}%` }}
                        />
                      </div>
                    </NeuCard>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && recipes.length === 0 && !error && (
            <p className="mt-8 text-center text-xs text-muted-foreground">{t("emptyState")}</p>
          )}

          <ExpiryPanel
            items={pantry}
            onRemove={(id) =>
              setPantry((prev) => {
                const next = prev.filter((p) => p.id !== id);
                savePantry(next);
                return next;
              })
            }
            onUse={(name) => add(name)}
          />

          <GroceryListPanel recipes={recipes} />

          <OfflineRecipes
            onOpen={(r) => {
              setRecipes((prev) => (prev.some((x) => x.id === r.id) ? prev : [r, ...prev]));
              setActive(r);
            }}
          />

          <DigestCard pantry={pantry} />

          <KitchenModeToggle />

          <WastePartnerCard
            items={[...bucketByExpiry(pantry).expired, ...bucketByExpiry(pantry).today, ...bucketByExpiry(pantry).soon].map(
              (i) => ({
                name: i.name,
                ...(i.quantity ? { quantity: i.quantity } : {}),
                ...(i.expiresOn ? { expiresOn: i.expiresOn } : {}),
              }),
            )}
            {...(prefs.country ? { country: prefs.country } : {})}
          />

          <ImportSheet
            open={extraSheet === "import"}
            onClose={() => setExtraSheet(null)}
            pantry={items}
            onImported={(recipe) => {
              setRecipes((prev) => [recipe, ...prev]);
              setActive(recipe);
            }}
          />
          <ReceiptScanSheet
            open={extraSheet === "receipt"}
            onClose={() => setExtraSheet(null)}
            onConfirm={(scanned: ScannedItem[]) => {
              addMany(scanned.map((s) => s.name));
              trackItems(
                scanned.map((s) => ({
                  name: s.name,
                  source: "receipt" as const,
                  ...(s.quantity ? { quantity: s.quantity } : {}),
                  ...(s.expiresOn ? { expiresOn: s.expiresOn } : {}),
                })),
              );
            }}
          />
          <CommunitySheet
            open={extraSheet === "community"}
            onClose={() => setExtraSheet(null)}
            current={active ?? recipes[0] ?? null}
            userId={session?.id ?? null}
            userEmail={session?.email ?? null}
            onNeedSignIn={() => setExtraSheet("signin")}
            onOpenRecipe={(recipe) => {
              setRecipes((prev) => [recipe, ...prev]);
              setActive(recipe);
            }}
          />
          <SignInSheet
            open={extraSheet === "signin"}
            onClose={() => setExtraSheet(null)}
            email={session?.email ?? null}
          />

          <InputFab onPick={openInput} />
          <CameraCapture
            open={sheet === "camera"}
            onClose={() => setSheet(null)}
            onConfirm={addMany}
          />
          <VoiceInput open={sheet === "mic"} onClose={() => setSheet(null)} onConfirm={addMany} />
        </div>
      )}
    </div>
  );
}
