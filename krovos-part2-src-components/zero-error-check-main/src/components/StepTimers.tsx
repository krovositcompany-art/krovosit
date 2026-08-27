import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

import { useLang } from "@/lib/i18n";
import { beep, formatClock, stepDurationSeconds } from "@/lib/timers";

/** 15. Tappable inline timer for a single cooking step. */
export function StepTimer({ step }: { step: string }) {
  const { t } = useLang();
  const total = stepDurationSeconds(step);
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    tick.current = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDone(true);
          beep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [running]);

  if (total === 0) return null;

  const reset = () => {
    setRunning(false);
    setDone(false);
    setLeft(total);
  };

  return (
    <div className="mt-2 flex items-center gap-2">
      <button
        onClick={() => (done ? reset() : setRunning((r) => !r))}
        className={`neu-raised neu-press flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-[11px] font-semibold ${
          done ? "text-destructive" : running ? "text-accent" : ""
        }`}
      >
        {done ? (
          <RotateCcw className="h-3.5 w-3.5" />
        ) : running ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
        {done ? t("timerDone") : formatClock(left)}
      </button>
      {!running && !done && (
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Timer className="h-3 w-3" /> {t("startTimer")}
        </span>
      )}
    </div>
  );
}
