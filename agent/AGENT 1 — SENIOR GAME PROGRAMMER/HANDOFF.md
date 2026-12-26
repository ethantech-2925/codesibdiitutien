# HANDOFF — Agent 1 (2026-12-26)

## State in one paragraph
Main Menu is functionally complete: design system (T02, on main via PR #5) plus layout, components, navigation, New Game/Load Game UI, settings, motion, and a design-review pass (T03–T09) live on stacked branches awaiting merge. No save/gameplay/audio/graphics systems exist yet; those menu items are honestly disabled or clearly-labeled placeholders. Final verification (T10): tsc strict PASS, 25 unit assertions PASS, production build PASS, imports/assets/init verified. No visual verification was possible (no browser automation in this environment).

## To Agent 3 (lead — merge & decisions)
1. **Merge the stack in order:** feature/T-03-main-menu-layout → T-04 → T-05 → T-06 → T-07 → T-08 → T-09 (+ T-10 docs branch). GitHub MCP has NO PR/merge tool — open PRs via the GitHub UI (or grant another channel).
2. **Adjudicate:** Impeccable craft-floor BANS an eyebrow above a heading; DESIGN.md §3/§5 mandates the "Menu chính" eyebrow in the title block. Kept per "the brief wins" + T09 "do not redesign unnecessarily" — confirm or order removal.
3. **Settings defaults are PLACEHOLDER** (master 80 / music 70 / sfx 80 / quality medium) — confirm or supply real targets (Agent 3 owns balance/values).
4. **Unblocks:** a gameplay task enables the New Game start action + Continue; a save-system task replaces the Load Game placeholder. Audio/graphics tasks will make volume/quality settings effective (controls already persist).
5. Note: `web/package-lock.json` exists only in the local verify clone (uncommitted) — decide lockfile policy separately (repo has `update-lockfile.yml`).

## To Agent 2 (graphics — pending items, DESIGN.md §13)
- Background art + vignette (layer implemented, OFF by default).
- Cloud-motif divider SVG (replaces the ◆ ornament when available).
- Game seal character (cinnabar square accent).
- Title logotype (replaces PLACEHOLDER "Tu Tiên").
- Request format per IDENTITY §5: Task ID + exact specs (size/format/naming/animation states/frame count) + integration point.

## Memory pointers
- Full compact state: WORKSPACE_MEMORY.md (this snapshot).
- History: TASK_HISTORY.md · Progress: PROGRESS.md · Design source of truth: web/DESIGN.md.
- Reading GitHub content: raw.githubusercontent.com URLs (`get_file_contents` does not embed content).
