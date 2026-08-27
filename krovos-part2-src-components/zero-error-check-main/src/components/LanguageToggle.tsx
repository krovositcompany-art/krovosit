import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { NeuChip } from "./neu";

export function LanguageToggle() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="fixed right-4 top-4 z-50">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Language"
        className="neu-raised flex items-center gap-1 rounded-full bg-background px-4 py-2 text-xs font-semibold text-foreground"
      >
        Language
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="neu-raised mt-2 flex w-36 flex-col gap-2 rounded-2xl bg-background p-2">
          <NeuChip
            selected={lang === "bn"}
            onClick={() => {
              setLang("bn");
              setOpen(false);
            }}
          >
            বাংলা
          </NeuChip>
          <NeuChip
            selected={lang === "en"}
            onClick={() => {
              setLang("en");
              setOpen(false);
            }}
          >
            English
          </NeuChip>
        </div>
      )}
    </div>
  );
}
