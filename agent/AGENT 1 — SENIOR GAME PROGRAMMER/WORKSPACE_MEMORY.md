# WORKSPACE_MEMORY — Agent 1 (compact snapshot)

Compacted: 2026-12-26 (Asia/Bangkok) · Status: T02–T10 COMPLETE · Next: merge stack, then gameplay tasks.

## 0. Identity & hard rules
- Agent 1 — Senior Game Programmer of Cultivation Game Project; reports to Agent 3.
- Repo (current, verified via MCP): `ethantech-2925/Aetherionrealm`, default branch `main`. The older snapshots' name `codesibdiitutien` is OBSOLETE.
- GitHub via MCP only. MCP has NO PR/merge tools → stacked branches; every write verified (re-read raw + list_commits + fc local↔remote). Max 2 retries/op; report BLOCKED with actual error.
- MCP quirk: `get_file_contents` returns SHA but NOT content → read via `https://raw.githubusercontent.com/ethantech-2925/Aetherionrealm/<branch>/<path>`.
- Local verify clone: `F:\VIBE CODING\gamewed3d\Aetherionrealm` (npm cache inside workspace; esbuild spawn needs sandbox escalation — one-shot approvals used for builds).

## 1. Current web/ architecture (T10 verified)
React 19 + Vite 6 + TS strict + plain CSS. No router, no state library, no test framework installed (unit tests run via Node type-stripping: `web/name-validation.test.ts`, `web/settings-store.test.ts` — temporary, NOT committed).
- `src/main.tsx` — unchanged scaffold (StrictMode + createRoot) → game init intact.
- `src/App.tsx` → `components/MainMenu.tsx`: screen state machine `menu|settings|new-game|load-game`; owns settings state (single source of truth), applies `data-reduced-motion` globally, syncs `fullscreenchange`, pointer parallax (rAF), keyboard nav (arrows/Home/End, skips disabled), focus return on back, exit via `window.close()` + honest blocked message.
- `components/`: `Button` (variants primary/secondary/ghost/destructive per DESIGN.md §6), `SettingsPanel`, `NewGamePanel`, `LoadGamePanel`, `icons.tsx` (ChevronLeft/Lock/Alert inline SVG, aria-hidden).
- `hooks/useSubScreen.ts` — focus first control on mount + Escape = back.
- `settings/store.ts` — pure store; key `cm-settings-v1`; validation (clamp 0–100, enum, bool); corrupt-JSON fallback; one-time migration from legacy `cm-settings-reduced-motion` (T05).
- `validation/characterName.ts` — pure: trim, 2–24 chars, Unicode letters/numbers/space/hyphen/dot.
- `styles/tokens.css` (T02) + `style.css` (T03–T09 layered blocks).
- `index.html` — Google Fonts `<link>` (Cormorant Garamond 500/600/700, Be Vietnam Pro 400/500/600, Cinzel 600, display=swap) — the ONLY external reference. Zero local asset references anywhere in src.

## 2. Branch stack (awaiting merge, in order)
main `718beea` (T-02 via PR #5) → `feature/T-03-main-menu-layout` `9dcdab1` → `feature/T-04-main-menu-component` `f0cc32f` → `feature/T-05-main-menu-navigation` `74997b6` → `feature/T-06-new-game-load-game-ui` `53d6462`+`fcebf5c` → `feature/T-07-settings-interface` `4cb0e1f` → `feature/T-08-menu-motion` `bf74f82` → `feature/T-09-impeccable-review` `6598b75` → `feature/T-10-final-verification` (docs; SHA in completion report).

## 3. Fixed decisions (this cycle)
- Honest disabled pattern: unavailable features = native `disabled` + visible reason + lock glyph + no-hover (T05/T06). T09: disabled menu rows keep opacity 1 (legibility > opacity convention; contrast floor 4.5:1).
- Save system: does NOT exist (inspected T06/T10: only localStorage use = settings). Load Game = clearly-labeled placeholder; never fabricate slots/metadata.
- Settings: apply-immediately + persist (no draft/cancel state). Resolution + language OMITTED (unsupported in web shell: no engine/i18n). Volume/graphics defaults PLACEHOLDER: 80/70/80/medium.
- Motion budget: transform/opacity only; 7 CSS-only qi motes (opacity ≤0.14); parallax ±6px/±2px rAF-throttled; dual reduced-motion guards (media query + `data-reduced-motion`).
- Design: ink/jade/gold/cinnabar/paper palette (T02 DESIGN.md); cinnabar never small text; semantic tokens only in components.
- Title/eyebrow text "Tu Tiên"/"Menu chính" = PLACEHOLDER pending brand (DESIGN.md §13).

## 4. Verification evidence (T10, final state)
`tsc -b` strict PASS · tests 11/11 + 14/14 PASS · `vite build` 38 modules PASS (CSS 13.56 kB gzip 3.18, JS 238.12 kB gzip 73.89) · imports resolve · no missing assets · main.tsx intact. NO visual verification (no browser automation in environment) — manual steps in PROGRESS/TASK_HISTORY.

## 5. Open items
1. Merge stacked branches (no PR tool in MCP — GitHub UI needed).
2. Title/logotype + vignette + cloud-motif divider + seal: pending Agent 2 / brand.
3. Craft-floor BANS eyebrow-above-heading; DESIGN.md §3/§5 mandates it — kept per "the brief wins"; Agent 3 to adjudicate.
4. Settings defaults are PLACEHOLDER — Agent 3 to confirm real targets.
5. Older docs (TDD/INTERFACES, 2026-12-21) still describe Phaser/IndexedDB plan — not aligned with the React web shell actually built; revisit at first gameplay task.
6. `web/package-lock.json` generated locally by npm install but NOT committed (repo has no lockfile; `update-lockfile.yml` workflow exists — untouched).
