import { useState } from "react";
import { ArrowLeft, Clock, Headphones, MessageCircle, ShoppingBasket } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type { Recipe } from "@/lib/ai.functions";
import { useLang } from "@/lib/i18n";
import { NeuButton, NeuCard } from "./neu";
import { RecipeChat } from "./RecipeChat";
import { ServingScaler } from "./ServingScaler";
import { AisleRoute } from "./AisleRoute";
import { VideoTutorial } from "./VideoTutorial";
import { VoiceGuidedCooking } from "./VoiceGuidedCooking";
import { SurpriseRemix } from "./SurpriseRemix";
import { HouseholdPortionSync } from "./HouseholdPortionSync";
import { CoverImage } from "./CoverImage";
import { RateRefineCard } from "./RateRefineCard";
import { SaveOfflineButton } from "./OfflineRecipes";
import { scaleQuantity } from "@/lib/scale";

export function RecipeDetail({
  recipe,
  onBack,
  pantry = [],
  onRecipe,
}: {
  recipe: Recipe;
  onBack: () => void;
  pantry?: string[];
  onRecipe?: (r: Recipe) => void;
}) {
  const { t, lang } = useLang();
  const [chatOpen, setChatOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const baseServings = recipe.servings || 2;
  const [servings, setServings] = useState(baseServings);
  const factor = servings / baseServings;


  const axes = [
    { key: "sour", bn: "টক", en: "Sour" },
    { key: "sweet", bn: "মিষ্টি", en: "Sweet" },
    { key: "umami", bn: "উমামি", en: "Umami" },
    { key: "salty", bn: "নোনতা", en: "Salty" },
    { key: "bitter", bn: "তিতা", en: "Bitter" },
    { key: "spicy", bn: "ঝাল", en: "Spicy" },
  ] as const;

  const data = axes.map((a) => ({
    axis: lang === "bn" ? a.bn : a.en,
    value: recipe.flavor[a.key] ?? 0,
  }));

  return (
    <div className="mx-auto w-full max-w-md px-5 pb-24 pt-20">
      <NeuButton size="sm" onClick={onBack} className="mb-5">
        <ArrowLeft className="h-4 w-4" /> {t("back")}
      </NeuButton>

      <CoverImage
        recipeId={recipe.id}
        title={recipe.title}
        subtitle={recipe.subtitle ?? ""}
      />

      <h1 className="text-2xl font-bold leading-snug">{recipe.title}</h1>
      {recipe.subtitle && (
        <p className="mt-1 text-sm text-muted-foreground">{recipe.subtitle}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="neu-inset flex items-center gap-1.5 rounded-2xl px-3 py-2">
          <Clock className="h-3.5 w-3.5 text-accent" />
          {recipe.timeMinutes} {t("minutes")}
        </span>
        <span className="neu-inset rounded-2xl px-3 py-2">
          {t("utilization")}: {Math.round(recipe.utilization)}%
        </span>
        <span
          className={`neu-inset rounded-2xl px-3 py-2 ${
            recipe.nutrition === "green"
              ? "text-emerald-600"
              : recipe.nutrition === "yellow"
                ? "text-amber-600"
                : "text-destructive"
          }`}
        >
          ●
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <NeuButton size="sm" onClick={() => setVoiceOpen(true)}>
          <Headphones className="h-3.5 w-3.5" /> {t("voiceMode")}
        </NeuButton>
        <SaveOfflineButton recipe={recipe} />
      </div>

      <SurpriseRemix
        recipe={recipe}
        pantry={pantry}
        onRecipe={(next) => onRecipe?.(next)}
      />

      <NeuCard className="mt-5">
        <h2 className="mb-3 text-sm font-bold">{t("ingredients")}</h2>
        <div className="mb-4">
          <ServingScaler servings={servings} onChange={setServings} />
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          {recipe.ingredients.map((i) => (
            <li key={i.name} className="flex justify-between gap-3">
              <span>{i.name}</span>
              <span className="text-muted-foreground">
                {scaleQuantity(i.quantity, factor, lang)}
              </span>
            </li>
          ))}
        </ul>
      </NeuCard>

      <HouseholdPortionSync onApply={setServings} />


      {recipe.missing.length > 0 && (
        <NeuCard className="mt-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <ShoppingBasket className="h-4 w-4 text-accent" /> {t("missing")}
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            {recipe.missing.map((m) => (
              <li key={m.name} className="flex justify-between gap-3">
                <span>{m.name}</span>
                <span className="text-xs text-muted-foreground">{m.aisle}</span>
              </li>
            ))}
          </ul>
        </NeuCard>
      )}

      <AisleRoute missing={recipe.missing} />

      <NeuCard className="mt-4">
        <h2 className="mb-1 text-sm font-bold">{t("flavor")}</h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="72%">
              <PolarGrid stroke="var(--muted-foreground)" opacity={0.3} />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <Radar
                dataKey="value"
                stroke="var(--accent)"
                fill="var(--accent)"
                fillOpacity={0.35}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </NeuCard>

      <NeuCard className="mt-4">
        <h2 className="mb-3 text-sm font-bold">{t("steps")}</h2>
        <ol className="flex flex-col gap-4 text-sm">
          {recipe.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="neu-raised flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-accent">
                {i + 1}
              </span>
              <span className="pt-1 leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </NeuCard>

      <VideoTutorial title={recipe.title} />

      <div className="mt-6">
        {chatOpen ? (
          <RecipeChat recipe={recipe} />
        ) : (
          <NeuButton variant="accent" size="lg" onClick={() => setChatOpen(true)}>
            <MessageCircle className="h-4 w-4" /> {t("chatBot")}
          </NeuButton>
        )}
      </div>

      <RateRefineCard recipe={recipe} />

      <VoiceGuidedCooking
        recipe={recipe}
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
      />
    </div>

  );
}
