# Smart Pantry Plus

This project is "Smart Pantry AI" — continuing in a new session (see attached zip). Steps 1 and 2 (Sections 3-5) are fully complete and working — camera/voice/text input, onboarding, recipe generation, recipe detail + chat, import/receipt/community/expiry/waste-partner/serving-scaler/aisle-route features are all shipped and typecheck-clean. Do not touch or refactor any of that.



Step 3 (Section 6 — 20 premium features) is in progress. Two data-layer files already exist, purely additive, with logic ready for wiring up:

- `src/lib/premium-store.ts` — grocery list sync/merge, cooking streaks & badges, offline recipe cache, household/family profiles with portion math, adaptive difficulty learning, rate-&-refine feedback, notification digest settings, cover-image cache, kitchen-mode settings.

- `src/lib/nutrition.ts` — traffic-light nutrition scoring.



No UI components for any of the 20 items exist yet, and nothing is wired into `index.tsx` or `RecipeDetail.tsx`. The app is currently functionally identical to end of Step 2.



⚠️ CRITICAL CONSTRAINT: Steps 1, 2, and the existing `premium-store.ts`/`nutrition.ts` logic are working — do not touch, refactor, or break them. Work additively only. Keep `LOVABLE_API_KEY`/`CUSTOM_AI_API_KEY` server-side only.



Now build Step 3 in order, starting fresh from item 1 since no UI work has landed yet:

1. Smart grocery list auto-sync — build `GroceryListPanel.tsx`, wire into `index.tsx`

2. Voice-guided hands-free cooking mode

3. AI recipe remix / "Surprise Me"

4. "Use It Up" leftover reminders

5. Household-synced portion calculator

6. Offline recipe caching

7. Traffic-light nutrition score

8. Cooking streaks / achievement badges

9. Multi-recipe meal prep mode

10. AI-generated recipe cover images

11. Kitchen Mode (screen-always-on, large text)

12. Adaptive difficulty learning

13. Family profiles / shared household pantry

14. Substitution confidence score UI

15. Built-in step-synced cooking timers

16. Local/seasonal ingredient suggestions

17. Recipe cost estimator

18. Auto-generated shareable dish cards

19. Rate & refine feedback loop

20. Smart notifications digest



For items 1, 6, 7, 8, 10, 11, 12, 13, 19, 20 — the logic already exists in `premium-store.ts`/`nutrition.ts`, so just build the component + integration, don't rewrite the logic. For items 2, 3, 4, 5, 9, 14, 15, 16, 17, 18 — write the logic lib (and `premium.functions.ts` server functions / image-cover server route where needed) first, then the component and integration.



Confirm typecheck stays clean and no console errors as you go. If credits run low mid-list, finish the current item cleanly and stop, then report exactly which items (by number) are fully shippable versus which remain — same format as before.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2cd71deb-9ab7-4a79-8ba0-dff062ae4d30).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
