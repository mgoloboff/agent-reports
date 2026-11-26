# Gen Report — Design State (current)

> This file captures where the project stands after Phase 4 and the post-critique design conversation. Read this before running any new design work.

---

## What we have

| File | Status |
|---|---|
| `phase-1-framing.md` | Complete — Strategist + Researcher |
| `phase-2-architecture.md` | Complete — superseded by companion product pivot (see below) |
| `phase-3-design.md` | Complete — all 5 critical/high fixes applied |
| `phase-4-critique.md` | Complete — 14 findings, 3 critical resolved |

---

## The pivot: Investigation is a companion product

**Original direction (phase-2):** Investigation tab lives inside LEADS as a second tab alongside the data table.

**Current direction:** Investigation is a **companion product** — launched from the LEADS table when an analyst clicks "Investigate" on a flagged anomaly, but opens in its own browser window with its own URL space. It's a separate product that shares the same data layer.

**Why:** Investigation and reporting are fundamentally different mental modes. The table is declarative (I know what I want, I build a query). The investigation is generative (something looks wrong, help me understand why). Forcing them into the same shell creates friction — this explains every "how do we get out of the table" conversation in Phase 2.

**Tab within LEADS still exists:** The in-app tab is the entry point (default). It has a "detach" button (↗) that opens the investigation as a standalone window. That window has no LEADS header, no nav — just the investigation + steering input.

**Analogues:** GA4 Explore, Looker Studio, Mode AI, Tableau Pulse.

---

## Open questions (unresolved, need Matias)

1. **Can investigations start without an anomaly trigger?** Can the analyst open the investigation product directly and ask their own question? Or is it always entered from a table anomaly?
2. **What happens when you close an investigation?** Saved to history / accessible later, or gone?
3. **Product name?** Does the companion product have its own name, or is it "Investigation" within LEADS?
4. **Visual language confirmation:** Need a screenshot or Figma of existing LEADS UI to get ground truth on fonts, colors, table style, elevation. The first mockup used wrong fonts (Poppins) and wrong background tint (#faf8ff) — not from the LEADS DS.

---

## Visual design direction (from Matias, post Phase 4)

Before building the next mockup, these are the confirmed design constraints:

1. **DS:** Ant Design — same as the existing LEADS system. No new design system.
2. **Chart library:** AntV G2Plot (recommended — first-party Ant Design stack) or Apache ECharts.
3. **Visual-first:** More charts and graphs, less prose. The Investigation is primarily a visual dashboard.
4. **AI signaling:** Restrained — no rainbow gradients everywhere. The system is AI, it doesn't need to announce itself constantly.
5. **No LEADS header/logo:** It's a feature within the system, not a standalone product with its own branding.
6. **Email draft panel:** Should look like Gmail Compose — the actual Gmail compose window, not a custom email UI.
7. **Background:** Must follow LEADS's actual background color (not the purple-tinted #faf8ff invented in the first mockup).

---

## What the next design iteration should focus on

1. Get visual language ground truth from Matias (screenshot or Figma of LEADS)
2. Redesign the Investigation using Ant Design tokens + AntV G2Plot charts
3. Visual-first layout: lead with charts, supporting text below or in accordions
4. Companion product shell: standalone window, no LEADS nav
5. Gmail Compose as the email draft panel
6. Restrained AI signaling — one or two places max, not every component

---

## Known design gaps (from Phase 4 Critique, still unresolved)

- Tab management model for parallel investigations (naming, close action, overflow)
- Investigation resume state (session dividers, AI summary banner on return)
- Dark mode token for ai-surface-tint
- ActionSuggestionChips content source (AI-generated vs static)
- EmailDraftPanel sync state after "Open in email"
- Feedback loop on AnomalyFlag quality (dismiss / "expected variance" action)
