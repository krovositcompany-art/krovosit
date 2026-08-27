import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Headphones, Mic, Repeat, Square, Volume2 } from "lucide-react";

import { NeuButton, NeuCard } from "./neu";
import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import {
  listenForCommands,
  recognitionSupported,
  requestWakeLock,
  speak,
  stopSpeaking,
  ttsSupported,
  type VoiceCommand,
} from "@/lib/speech";
import { recordActivity } from "@/lib/premium-store";
import type { Recipe } from "@/lib/recipe-schema";

/**
 * 2. Voice-guided hands-free cooking mode.
 *
 * Additive overlay: reads each step aloud with `speech.ts` TTS and listens for
 * "next" / "back" / "repeat" / "stop" in Bangla or English. Degrades to plain
 * tap navigation when the browser lacks speech support.
 */
export function VoiceGuidedCooking({
  recipe,
  open,
  onClose,
}: {
  recipe: Recipe;
  open: boolean;
  onClose: () => void;
}) {
  const { t, lang } = useLang();
  const [index, setIndex] = useState(0);
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);
  const total = recipe.steps.length;

  const say = useCallback(
    (i: number) => {
      const step = recipe.steps[i];
      if (!step) return;
      const prefix = lang === "bn" ? `ধাপ ${i + 1}। ` : `Step ${i + 1}. `;
      speak(prefix + step, lang);
    },
    [recipe.steps, lang],
  );

  const go = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(total - 1, next));
      setIndex(clamped);
      haptic("select");
      say(clamped);
    },
    [total, say],
  );

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    recordActivity("handsFree");
    say(0);
    void requestWakeLock().then((lock) => {
      wakeRef.current = lock;
    });
    return () => {
      stopSpeaking();
      void wakeRef.current?.release().catch(() => {});
      wakeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || !listening) return;
    const handle = (cmd: VoiceCommand, transcript: string) => {
      setHeard(transcript);
      if (cmd === "next") setIndex((i) => Math.min(total - 1, i + 1));
      else if (cmd === "back") setIndex((i) => Math.max(0, i - 1));
      else if (cmd === "repeat") setIndex((i) => i);
      else if (cmd === "stop") setListening(false);
    };
    const stop = listenForCommands(lang, handle);
    stopRef.current = stop;
    if (!stop) setListening(false);
    return () => {
      stopRef.current?.();
      stopRef.current = null;
    };
  }, [open, listening, lang, total]);

  useEffect(() => {
    if (open) say(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!open) return null;

  const step = recipe.steps[index] ?? "";
  const canListen = recognitionSupported();

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background/98 px-5 py-8 backdrop-blur">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Headphones className="h-4 w-4 text-accent" /> {t("voiceMode")}
          </h2>
          <NeuButton
            size="sm"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
          >
            <Square className="h-3.5 w-3.5" /> {t("stopVoice")}
          </NeuButton>
        </div>

        <p className="mb-4 text-xs text-muted-foreground">{t("voiceModeHint")}</p>

        <NeuCard className="flex-1">
          <p className="mb-3 text-xs font-semibold text-accent">
            {t("stepLabel")} {index + 1} / {total}
          </p>
          <p className="text-2xl font-semibold leading-relaxed">{step}</p>
        </NeuCard>

        <div className="neu-inset mt-4 h-2 overflow-hidden rounded-full">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${((index + 1) / Math.max(1, total)) * 100}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <NeuButton size="sm" onClick={() => go(index - 1)} disabled={index === 0}>
            <ChevronLeft className="h-4 w-4" />
          </NeuButton>
          <NeuButton size="sm" onClick={() => say(index)}>
            <Repeat className="h-4 w-4" />
          </NeuButton>
          <NeuButton size="sm" onClick={() => go(index + 1)} disabled={index >= total - 1}>
            <ChevronRight className="h-4 w-4" />
          </NeuButton>
        </div>

        <NeuButton
          variant={listening ? "accent" : "default"}
          size="lg"
          className="mt-4"
          disabled={!canListen}
          onClick={() => {
            haptic("tap");
            setListening((l) => !l);
          }}
        >
          <Mic className="h-4 w-4" />
          {!canListen ? t("notSupported") : listening ? t("listening") : t("startVoice")}
        </NeuButton>

        {!ttsSupported() && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Volume2 className="h-3.5 w-3.5" /> {t("notSupported")}
          </p>
        )}
        {heard && <p className="mt-3 text-center text-xs text-muted-foreground">“{heard}”</p>}
      </div>
    </div>
  );
}
