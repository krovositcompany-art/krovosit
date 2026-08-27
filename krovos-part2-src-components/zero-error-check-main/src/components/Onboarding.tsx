import { useState } from "react";
import { ChefHat, Check } from "lucide-react";
import { useLang, type Key } from "@/lib/i18n";
import type { Prefs } from "@/lib/prefs";
import { NeuButton, NeuCard, NeuChip } from "./neu";

type Q = {
  key: keyof Prefs;
  label: Key;
  multi?: boolean;
  options: { bn: string; en: string }[];
};

const questions: Q[] = [
  {
    key: "country",
    label: "q_country",
    options: [
      { bn: "বাংলাদেশ", en: "Bangladesh" },
      { bn: "ভারত", en: "India" },
      { bn: "মধ্যপ্রাচ্য", en: "Middle East" },
      { bn: "ইউরোপ / আমেরিকা", en: "Europe / Americas" },
      { bn: "অন্য", en: "Other" },
    ],
  },
  {
    key: "spice",
    label: "q_spice",
    options: [
      { bn: "কম", en: "Mild" },
      { bn: "মাঝারি", en: "Medium" },
      { bn: "ঝাল", en: "Spicy" },
      { bn: "অতি ঝাল", en: "Extra spicy" },
    ],
  },
  {
    key: "salt",
    label: "q_salt",
    options: [
      { bn: "কম লবণ", en: "Low salt" },
      { bn: "স্বাভাবিক", en: "Normal" },
      { bn: "বেশি লবণ", en: "High salt" },
    ],
  },
  {
    key: "diet",
    label: "q_diet",
    multi: true,
    options: [
      { bn: "কোনোটি নয়", en: "None" },
      { bn: "নিরামিষ", en: "Vegetarian" },
      { bn: "ভেগান", en: "Vegan" },
      { bn: "ল্যাকটোজ / দুধে অ্যালার্জি", en: "Dairy allergy" },
      { bn: "বাদামে অ্যালার্জি", en: "Nut allergy" },
    ],
  },
  {
    key: "time",
    label: "q_time",
    options: [
      { bn: "১৫ মিনিটের কম", en: "Under 15 min" },
      { bn: "১৫–৩০ মিনিট", en: "15–30 min" },
      { bn: "৩০+ মিনিট", en: "30+ min" },
    ],
  },
];

export function Onboarding({ onDone }: { onDone: (p: Prefs) => void }) {
  const { t, lang } = useLang();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Prefs>({});
  const q = questions[step]!;
  const current = answers[q.key];
  const selectedList = Array.isArray(current) ? current : [];

  const advance = () => {
    if (step === questions.length - 1) onDone({ ...answers, onboarded: true });
    else setStep(step + 1);
  };

  const pick = (value: string) => {
    if (q.multi) {
      const next = selectedList.includes(value)
        ? selectedList.filter((v) => v !== value)
        : [...selectedList, value];
      setAnswers({ ...answers, diet: next });
    } else {
      setAnswers({ ...answers, [q.key]: value });
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-20">
      <div className="mb-6 flex items-center gap-3">
        <div className="neu-raised flex h-12 w-12 items-center justify-center rounded-2xl bg-background text-accent">
          <ChefHat className="h-6 w-6" />
        </div>
        <div key={lang} className="lang-fade">
          <h1 className="text-lg font-bold leading-tight">{t("appName")}</h1>
          <p className="text-xs text-muted-foreground">{t("onboardingIntro")}</p>
        </div>
      </div>

      <div className="mb-5 flex gap-1.5">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i <= step ? "bg-accent" : "neu-inset bg-background"
            }`}
          />
        ))}
      </div>

      <NeuCard key={`${step}-${lang}`} className="lang-fade flex-1">
        <h2 className="mb-5 text-base font-bold">{t(q.label)}</h2>
        <div className="flex flex-col gap-3">
          {q.options.map((o) => {
            const value = o.en;
            const selected = q.multi ? selectedList.includes(value) : current === value;
            return (
              <NeuChip
                key={value}
                selected={selected}
                onClick={() => pick(value)}
                className="flex items-center justify-between"
              >
                <span>{lang === "bn" ? o.bn : o.en}</span>
                {selected && <Check className="h-4 w-4" />}
              </NeuChip>
            );
          })}
        </div>
      </NeuCard>

      <div className="mt-6 flex flex-col items-center gap-3">
        <NeuButton variant="accent" size="lg" onClick={advance}>
          {step === questions.length - 1 ? t("done") : t("next")}
        </NeuButton>
        <div className="flex items-center gap-5 text-xs">
          <button className="text-muted-foreground underline-offset-2 hover:underline" onClick={advance}>
            {t("skip")}
          </button>
          <button
            className="text-muted-foreground underline-offset-2 hover:underline"
            onClick={() => onDone({ onboarded: true })}
          >
            {t("skipAll")}
          </button>
        </div>
      </div>
    </div>
  );
}
