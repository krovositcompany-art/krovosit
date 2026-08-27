import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

/** Additive neumorphic bottom sheet used by the camera / voice / new feature panels. */
export function BottomSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button
        aria-label="close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/25 backdrop-blur-sm"
      />
      <div className="sheet-up relative max-h-[88vh] overflow-y-auto rounded-t-[2rem] bg-background px-5 pb-8 pt-5 shadow-[0_-12px_40px_rgba(0,0,0,0.16)]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-muted" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="close"
            className="neu-raised neu-press flex h-9 w-9 items-center justify-center rounded-2xl"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
