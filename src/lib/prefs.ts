export type Prefs = {
  country?: string;
  spice?: string;
  salt?: string;
  diet?: string[];
  time?: string;
  onboarded?: boolean;
};

const KEY = "sp-prefs";

export function loadPrefs(): Prefs {
  if (typeof localStorage === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Prefs;
  } catch {
    return {};
  }
}

export function savePrefs(p: Prefs) {
  localStorage.setItem(KEY, JSON.stringify(p));
}
