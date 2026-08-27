import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "bn" | "en";

const STORAGE_KEY = "sp-lang";

const dict = {
  appName: { bn: "স্মার্ট প্যান্ট্রি এআই", en: "Smart Pantry AI" },
  tagline: {
    bn: "ঘরে যা আছে, তা দিয়েই দুর্দান্ত রান্না",
    en: "Great cooking from whatever you already have",
  },
  language: { bn: "Language", en: "Language" },
  next: { bn: "পরবর্তী", en: "Next" },
  skip: { bn: "স্কিপ করুন", en: "Skip" },
  skipAll: { bn: "সব প্রশ্ন স্কিপ করুন", en: "Skip all questions" },
  done: { bn: "শেষ করুন", en: "Finish" },
  onboardingIntro: {
    bn: "আপনার পছন্দ জানলে রেসিপি আরও নিখুঁত হবে",
    en: "Tell us your taste for sharper recipes",
  },
  q_country: { bn: "আপনি কোন দেশ থেকে?", en: "Which country are you from?" },
  q_spice: { bn: "আপনি কেমন ঝাল পছন্দ করেন?", en: "How spicy do you like it?" },
  q_salt: { bn: "আপনার লবণ খাওয়ার পছন্দ কেমন?", en: "What is your salt preference?" },
  q_diet: {
    bn: "আপনার কোনো অ্যালার্জি বা ডায়েটরি রেস্ট্রিকশন আছে?",
    en: "Any allergies or dietary restrictions?",
  },
  q_time: {
    bn: "রান্নার জন্য কত সময় দিতে চান?",
    en: "How much time do you want to spend cooking?",
  },
  ingredientsTitle: { bn: "আপনার কাছে কী আছে?", en: "What do you have?" },
  ingredientsHint: {
    bn: "উপকরণের নাম লিখে যোগ করুন",
    en: "Type an ingredient and add it",
  },
  add: { bn: "যোগ করুন", en: "Add" },
  generate: { bn: "রেসিপি তৈরি করুন", en: "Generate recipes" },
  generating: { bn: "রেসিপি তৈরি হচ্ছে…", en: "Cooking up recipes…" },
  suggestions: { bn: "পরামর্শ", en: "Suggestions" },
  recipes: { bn: "আপনার রেসিপি", en: "Your recipes" },
  utilization: { bn: "উপকরণ ব্যবহার", en: "Ingredient use" },
  minutes: { bn: "মিনিট", en: "min" },
  ingredients: { bn: "উপকরণ", en: "Ingredients" },
  steps: { bn: "প্রস্তুত প্রণালী", en: "Steps" },
  missing: { bn: "আর দরকার", en: "Still needed" },
  flavor: { bn: "স্বাদের ভারসাম্য", en: "Flavor balance" },
  back: { bn: "ফিরে যান", en: "Back" },
  chatBot: { bn: "চ্যাট বট", en: "Chat bot" },
  chatHint: {
    bn: "এই রেসিপি নিয়ে যা জানতে চান জিজ্ঞেস করুন",
    en: "Ask anything about this recipe",
  },
  send: { bn: "পাঠান", en: "Send" },
  preferences: { bn: "পছন্দসমূহ", en: "Preferences" },
  editPrefs: { bn: "পছন্দ পরিবর্তন করুন", en: "Edit preferences" },
  emptyState: {
    bn: "কয়েকটি উপকরণ যোগ করে শুরু করুন",
    en: "Add a few ingredients to get started",
  },
  errorGeneric: {
    bn: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    en: "Something went wrong. Please try again.",
  },
  grocery: { bn: "স্মার্ট বাজারের তালিকা", en: "Smart grocery list" },
  groceryAutoSync: {
    bn: "রেসিপির অনুপস্থিত উপকরণ স্বয়ংক্রিয়ভাবে যোগ হয়",
    en: "Missing recipe items sync in automatically",
  },
  grocerySynced: { bn: "সিঙ্ক হয়েছে", en: "Synced" },
  groceryEmpty: {
    bn: "তালিকা খালি — রেসিপি তৈরি করলে প্রয়োজনীয় জিনিস এখানে আসবে",
    en: "List is empty — generate a recipe and needed items appear here",
  },
  groceryAddHint: { bn: "নিজে কিছু যোগ করুন", en: "Add your own item" },
  groceryFrom: { bn: "রেসিপি:", en: "For:" },
  groceryPending: { bn: "টি বাকি", en: "left to buy" },
  copyList: { bn: "কপি করুন", en: "Copy list" },
  copied: { bn: "কপি হয়েছে", en: "Copied" },
  clearDone: { bn: "কেনা মুছুন", en: "Clear done" },

  /* --- Section 6 premium features (items 2–20) --- */
  voiceMode: { bn: "হ্যান্ডস-ফ্রি রান্না", en: "Hands-free cooking" },
  voiceModeHint: {
    bn: "ধাপ শুনুন — বলুন “পরের ধাপ”, “আবার বলুন”, “আগের ধাপ”",
    en: "Listen to steps — say “next”, “repeat”, “back”",
  },
  startVoice: { bn: "শুরু করুন", en: "Start" },
  stopVoice: { bn: "বন্ধ করুন", en: "Stop" },
  stepLabel: { bn: "ধাপ", en: "Step" },
  listening: { bn: "শুনছি…", en: "Listening…" },
  notSupported: { bn: "এই ব্রাউজারে সমর্থিত নয়", en: "Not supported in this browser" },

  surprise: { bn: "চমক দিন", en: "Surprise Me" },
  surpriseHint: {
    bn: "একই উপকরণ, একদম আলাদা রান্না",
    en: "Same ingredients, a totally different dish",
  },
  remix: { bn: "রিমিক্স", en: "Remix" },
  remixHint: { bn: "কেমন মোড় চান? (ঐচ্ছিক)", en: "What twist? (optional)" },

  useItUp: { bn: "শেষ করে ফেলুন", en: "Use It Up" },
  useItUpHint: {
    bn: "যেগুলো দ্রুত নষ্ট হবে, আগে সেগুলো রান্না করুন",
    en: "Cook the items that will spoil first",
  },
  remindMe: { bn: "মনে করিয়ে দিন", en: "Remind me" },
  reminderOn: { bn: "রিমাইন্ডার চালু", en: "Reminders on" },

  portions: { bn: "পরিবারের পরিমাণ", en: "Household portions" },
  portionsHint: {
    bn: "একবার সদস্য যোগ করুন — রেসিপি নিজেই মাপ ঠিক করবে",
    en: "Add members once — recipes scale themselves",
  },
  applyPortions: { bn: "প্রয়োগ করুন", en: "Apply" },

  offline: { bn: "অফলাইন রেসিপি", en: "Offline recipes" },
  offlineHint: {
    bn: "ইন্টারনেট ছাড়াই সংরক্ষিত রেসিপি পড়ুন",
    en: "Read saved recipes without internet",
  },
  saveOffline: { bn: "অফলাইনে রাখুন", en: "Save offline" },
  savedOffline: { bn: "অফলাইনে সংরক্ষিত", en: "Saved offline" },
  online: { bn: "অনলাইন", en: "Online" },
  offlineNow: { bn: "অফলাইন", en: "Offline" },

  nutritionScore: { bn: "পুষ্টি স্কোর", en: "Nutrition score" },
  estimateNote: { bn: "আনুমানিক হিসাব", en: "Estimated" },

  streaks: { bn: "রান্নার ধারা", en: "Cooking streak" },
  streakDays: { bn: "দিনের ধারা", en: "day streak" },
  bestStreak: { bn: "সেরা", en: "Best" },
  badges: { bn: "অর্জন", en: "Badges" },
  markCooked: { bn: "রান্না হয়েছে", en: "Mark as cooked" },
  cookedDone: { bn: "রান্না হয়েছে ✓", en: "Cooked ✓" },

  mealPrep: { bn: "মিল প্রেপ মোড", en: "Meal prep mode" },
  mealPrepHint: {
    bn: "৩–৪টি রেসিপি একসাথে রান্নার পরিকল্পনা",
    en: "Plan 3–4 recipes in one cooking session",
  },
  buildPlan: { bn: "পরিকল্পনা তৈরি করুন", en: "Build plan" },
  sharedPrep: { bn: "যৌথ প্রস্তুতি", en: "Shared prep" },
  timeline: { bn: "সময়সূচি", en: "Timeline" },
  storageTips: { bn: "সংরক্ষণ", en: "Storage" },

  coverImage: { bn: "রেসিপির ছবি", en: "Recipe cover" },
  generateCoverBtn: { bn: "ছবি বানান", en: "Generate image" },

  kitchenMode: { bn: "কিচেন মোড", en: "Kitchen Mode" },
  kitchenModeHint: {
    bn: "স্ক্রিন জাগানো থাকবে, লেখা বড় হবে",
    en: "Screen stays awake, text gets bigger",
  },
  largeText: { bn: "বড় লেখা", en: "Large text" },
  keepAwake: { bn: "স্ক্রিন জাগানো", en: "Keep screen awake" },
  exitKitchen: { bn: "কিচেন মোড বন্ধ", en: "Exit Kitchen Mode" },

  difficulty: { bn: "কঠিনতা", en: "Difficulty" },
  easyLevel: { bn: "সহজ", en: "Easy" },
  mediumLevel: { bn: "মাঝারি", en: "Medium" },
  hardLevel: { bn: "কঠিন", en: "Hard" },
  howWasIt: { bn: "কেমন লাগল?", en: "How did it go?" },
  tooEasy: { bn: "সহজ ছিল", en: "Too easy" },
  justRight: { bn: "ঠিক ছিল", en: "Just right" },
  tooHard: { bn: "কঠিন ছিল", en: "Too hard" },

  family: { bn: "পরিবারের প্রোফাইল", en: "Family profiles" },
  familyHint: {
    bn: "এক প্যান্ট্রি, সবার আলাদা পছন্দ",
    en: "One shared pantry, individual preferences",
  },
  addMember: { bn: "সদস্য যোগ করুন", en: "Add member" },
  memberName: { bn: "নাম", en: "Name" },
  avoids: { bn: "এড়িয়ে চলে", en: "Avoids" },

  substitutions: { bn: "বিকল্প উপকরণ", en: "Substitutions" },
  confidence: { bn: "আত্মবিশ্বাস", en: "Confidence" },
  whyWorks: { bn: "কেন কাজ করে", en: "Why this works" },

  timers: { bn: "ধাপের টাইমার", en: "Step timers" },
  startTimer: { bn: "টাইমার", en: "Timer" },
  timerDone: { bn: "সময় শেষ!", en: "Time's up!" },

  seasonal: { bn: "এই মৌসুমের বাজার", en: "In season now" },
  seasonalHint: {
    bn: "এখন সস্তা ও তাজা — যোগ করে দেখুন",
    en: "Cheaper and fresher right now — try adding these",
  },

  costEstimate: { bn: "আনুমানিক খরচ", en: "Cost estimate" },
  perServing: { bn: "প্রতি জনে", en: "per serving" },
  totalCost: { bn: "মোট", en: "Total" },

  shareCard: { bn: "শেয়ার কার্ড", en: "Share card" },
  shareCardHint: {
    bn: "রান্না শেষে সুন্দর কার্ড বানিয়ে শেয়ার করুন",
    en: "Make a pretty card to share after cooking",
  },
  download: { bn: "ডাউনলোড", en: "Download" },
  share: { bn: "শেয়ার", en: "Share" },

  rateRecipe: { bn: "রেটিং ও মতামত", en: "Rate & refine" },
  rateHint: {
    bn: "আপনার মতামত পরের রেসিপিগুলো আরও ভালো করবে",
    en: "Your feedback tunes the next recipes",
  },
  noteOptional: { bn: "মন্তব্য (ঐচ্ছিক)", en: "Note (optional)" },
  saveFeedback: { bn: "সংরক্ষণ করুন", en: "Save" },
  saved: { bn: "সংরক্ষিত", en: "Saved" },

  digest: { bn: "দৈনিক রান্নার আইডিয়া", en: "Daily cooking digest" },
  digestHint: {
    bn: "প্রতিদিন একটি নোটিফিকেশন — মেয়াদ ও পছন্দ অনুযায়ী",
    en: "One daily nudge based on expiry and your taste",
  },
  enable: { bn: "চালু করুন", en: "Enable" },
  disable: { bn: "বন্ধ করুন", en: "Disable" },
  sendNow: { bn: "এখনই দেখুন", en: "Preview now" },
  hour: { bn: "সময়", en: "Time" },
} as const;


export type Key = keyof typeof dict;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string };

const LangContext = createContext<Ctx>({ lang: "bn", setLang: () => {}, t: (k) => dict[k].bn });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "bn" || stored === "en") setLangState(stored);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const value = useMemo<Ctx>(
    () => ({ lang, setLang, t: (k: Key) => dict[k][lang] }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
