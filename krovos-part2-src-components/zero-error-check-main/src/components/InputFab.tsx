import { useEffect, useState } from "react";
import { Camera, Keyboard, Mic } from "lucide-react";

import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";

export type InputMode = "camera" | "mic" | "text";

const order: InputMode[] = ["camera", "mic", "text"];

const icons = { camera: Camera, mic: Mic, text: Keyboard };

const labels = {
  camera: { bn: "ক্যামেরা", en: "Camera" },
  mic: { bn: "ভয়েস", en: "Voice" },
  text: { bn: "টাইপ", en: "Type" },
} as const;

/**
 * Floating action button whose icon rotates + crossfades between
 * camera -> mic -> text. Tapping it triggers the currently shown mode.
 */
export function InputFab({ onPick }: { onPick: (mode: InputMode) => void }) {
  const { lang } = useLang();
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (expanded) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % order.length), 2600);
    return () => clearInterval(id);
  }, [expanded]);

  const mode = order[index] ?? "camera";
  const Icon = icons[mode];

  return (
    <div className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-3">
      {expanded &&
        order.map((m, i) => {
          const MIcon = icons[m];
          return (
            <button
              key={m}
              onClick={() => {
                haptic("select");
                setExpanded(false);
                onPick(m);
              }}
              style={{ animationDelay: `${i * 55}ms` }}
              className="pop-in neu-raised neu-press flex items-center gap-2 rounded-2xl bg-background px-4 py-2.5 text-xs font-semibold"
            >
              <MIcon className="h-4 w-4 text-accent" />
              {labels[m][lang]}
            </button>
          );
        })}

      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            haptic("tap");
            setExpanded((e) => !e);
          }}
          aria-label={lang === "bn" ? "ইনপুট বিকল্প" : "Input options"}
          className="neu-raised neu-press flex h-11 w-11 items-center justify-center rounded-2xl bg-background text-[15px] font-bold text-muted-foreground"
        >
          {expanded ? "×" : "⋯"}
        </button>
        <button
          onClick={() => {
            haptic("select");
            onPick(mode);
          }}
          aria-label={labels[mode][lang]}
          className="neu-raised neu-press flex h-16 w-16 items-center justify-center rounded-3xl bg-accent text-accent-foreground"
        >
          <span key={mode} className="fab-swap flex items-center justify-center">
            <Icon className="h-6 w-6" />
          </span>
        </button>
      </div>
    </div>
  );
}
