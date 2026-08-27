import { useState } from "react";
import { Loader2, LogIn, LogOut, Mail } from "lucide-react";

import { BottomSheet } from "./BottomSheet";
import { NeuButton, NeuInput } from "./neu";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";

/**
 * Minimal sign-in sheet — only needed to publish/rate community recipes.
 * Everything else in the app keeps working in guest mode.
 */
export function SignInSheet({
  open,
  onClose,
  email,
}: {
  open: boolean;
  onClose: () => void;
  email?: string | null;
}) {
  const { lang } = useLang();
  const [mailInput, setMailInput] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const run = async (kind: "in" | "up") => {
    if (busy || !mailInput.trim() || password.length < 6) return;
    setBusy(true);
    setNote("");
    const creds = { email: mailInput.trim(), password };
    const { error } =
      kind === "in"
        ? await supabase.auth.signInWithPassword(creds)
        : await supabase.auth.signUp({
            ...creds,
            options: { emailRedirectTo: window.location.origin },
          });
    setBusy(false);
    if (error) {
      haptic("warn");
      setNote(error.message);
      return;
    }
    haptic("success");
    setPassword("");
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === "bn" ? "সাইন ইন" : "Sign in"}
    >
      {email ? (
        <div>
          <p className="mb-4 text-sm">
            {lang === "bn" ? "সাইন ইন করা আছে:" : "Signed in as"} <b>{email}</b>
          </p>
          <NeuButton
            size="lg"
            onClick={async () => {
              await supabase.auth.signOut();
              haptic("tap");
              onClose();
            }}
          >
            <LogOut className="h-4 w-4" />
            {lang === "bn" ? "সাইন আউট" : "Sign out"}
          </NeuButton>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-muted-foreground">
            {lang === "bn"
              ? "রেসিপি পাবলিশ বা রেটিং দিতে চাইলেই সাইন ইন দরকার — বাকি সব গেস্ট মোডেই চলবে।"
              : "Sign in only to publish or rate community recipes — everything else works in guest mode."}
          </p>
          <NeuInput
            value={mailInput}
            onChange={(e) => setMailInput(e.target.value)}
            placeholder={lang === "bn" ? "ইমেইল" : "Email"}
            inputMode="email"
            autoComplete="email"
          />
          <NeuInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder={lang === "bn" ? "পাসওয়ার্ড (৬+ অক্ষর)" : "Password (6+ characters)"}
            autoComplete="current-password"
          />
          {note && <p className="text-xs text-destructive">{note}</p>}
          <div className="flex gap-2">
            <NeuButton variant="accent" className="flex-1" onClick={() => run("in")} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              {lang === "bn" ? "সাইন ইন" : "Sign in"}
            </NeuButton>
            <NeuButton className="flex-1" onClick={() => run("up")} disabled={busy}>
              <Mail className="h-4 w-4" />
              {lang === "bn" ? "অ্যাকাউন্ট খুলুন" : "Sign up"}
            </NeuButton>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
