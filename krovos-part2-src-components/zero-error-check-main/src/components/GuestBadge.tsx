import { UserRound } from "lucide-react";

import { useLang } from "@/lib/i18n";

/** Guest-mode badge: makes it explicit that no account is needed. */
export function GuestBadge({ email, onSignIn }: { email?: string | null; onSignIn: () => void }) {
  const { lang } = useLang();
  const signedIn = Boolean(email);

  return (
    <button
      onClick={onSignIn}
      className="neu-raised neu-press flex items-center gap-2 rounded-2xl px-3 py-2 text-[11px] font-semibold"
    >
      <UserRound className="h-3.5 w-3.5 text-accent" />
      {signedIn ? email : lang === "bn" ? "গেস্ট মোড · অ্যাকাউন্ট লাগবে না" : "Guest mode · no account needed"}
    </button>
  );
}
