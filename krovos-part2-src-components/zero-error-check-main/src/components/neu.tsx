import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, Ref } from "react";

export function NeuCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("neu-raised rounded-3xl bg-background p-5", className)} {...props} />;
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "accent" | "ghost";
  size?: "sm" | "md" | "lg";
};

export function NeuButton({
  className,
  variant = "default",
  size = "md",
  ...props
}: BtnProps) {
  return (
    <button
      className={cn(
        "neu-press inline-flex select-none items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-60",
        size === "sm" && "px-3 py-2 text-sm",
        size === "md" && "px-5 py-3 text-sm",
        size === "lg" && "w-full px-6 py-4 text-base",
        variant === "default" && "neu-raised bg-background text-foreground",
        variant === "accent" && "neu-raised-accent bg-accent text-accent-foreground",
        variant === "ghost" && "text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function NeuChip({
  selected,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      className={cn(
        "rounded-2xl px-4 py-3 text-left text-sm font-medium transition-all duration-200",
        selected
          ? "neu-inset text-accent"
          : "neu-raised bg-background text-foreground active:scale-[0.99]",
        className,
      )}
      {...props}
    />
  );
}

export function NeuInput({
  className,
  ref,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  return (
    <input
      ref={ref}
      className={cn(
        "neu-inset w-full rounded-2xl bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30",
        className,
      )}
      {...props}
    />
  );
}
