# Phase 3: Design Direction — Investigation Tab (LEADS)

---

## ⚠️ Product Decisions (post-review, finalized before Phase 4)

| Decision | Resolution |
|---|---|
| Multi-investigation tabs | Multiple can be open in parallel — each is its own tab |
| Investigation persistence | **Living thread, not a frozen document.** The investigation is dynamic — the user can return at any time and keep steering. The EvidenceSnapshot is the starting point; everything below it grows as the investigation deepens. |
| Verified border treatment | Green (#00c875) — communicates "I confirmed this is accurate," not just ownership transfer |
| Steering input position | Sticky at the bottom of the tab — content grows upward above it, like a conversation thread |

**Critical implication for the architecture:** The EvidenceSnapshot described as "read-only" and "frozen" is accurate for that component specifically (it captures what triggered the investigation). But the Investigation Tab itself is not frozen — it is a living, accumulating thread. The sticky input at the bottom is load-bearing: it is the entry point for every deepening of the investigation. The mental model is closer to a conversation thread (Hex AI's "Thread → Project") than to a report document.

---

## UI Designer Output

### Visual Language

**Density:** Medium-dense — closer to Hex or Mode Analytics than to Tableau or Bloomberg. The Investigation Tab is a focused document that happens to contain live data. Each section breathes (24px inter-section gap), rows within charts compress to 32px height. The analyst should feel they are reading a brief, not staring at a wall of chrome.

**Color role:** Color carries data state and authorship, not decoration. `#0073ea` (primary) is used only for interactive affordances. `status-danger` (#d83a52) and `status-warning` (#f5a623) appear only on actual data anomalies, never as decoration. The ai-gradient is the single visual signal for AI provenance — used as a 2px left border on AI-generated section cards, never as background fill. Chart series colors use a fixed 6-color categorical palette: `#0073ea`, `#00c875`, `#f5a623`, `#d83a52`, `#9b59b6`, `#676879`.

**Typography:** Poppins 20/28 semibold for the anomaly title at the top of the tab. Metric callouts: Poppins 32/40 semibold with the delta in Figtree 14/20 beside it in status color. Section headers: Poppins 16/24 semibold. All body, chart labels, table content: Figtree 14/20 regular.

**Motion:** Two speeds. Fast (150ms, ease-out) for state changes. Deliberate (300ms, ease-in-out) for new AI-generated sections entering — 12px vertical translate + opacity 0→1. No continuous animations, no pulsing on loaded content.

**Visual tone references:**
- Mode Analytics (clean, professional, data-first)
- Linear (precise interaction feedback, strong information hierarchy)
- Notion AI (clear provenance separation between generated and authored content)

**Explicitly NOT:**
- Jasper / ChatGPT-style interfaces (pulsing AI persona, chat-first framing)
- Tableau Pulse (confident AI summaries with no derivation path)

---

### Entry Point in the Table

**AnomalyFlag component** — applied to the flagged table row:
- 2px left border using the ai-gradient (padding-box technique)
- Row background: 4% opacity tint of `#c084fc` (gradient's first stop) — signals without screaming
- Spark icon (16px, gradient stroke, not a star or robot head) adjacent to the anomalous cell value (not in the rightmost column — that makes it generic; it needs spatial proximity to the data it's flagging)
- **Cap: maximum 3–5 AnomalyFlags visible simultaneously** — only highest-confidence anomalies show flags. If more exist: a collapsed "Show N more anomalies" row below the table. This prevents the gradient from dominating a table during a campaign spike when 15–20 rows could all qualify.
- On row hover: visible secondary-style "Investigate" button (not ghost — ghost reads as disabled). Information hierarchy: row data reads first → spark icon registers second → Investigate button is deliberate/tertiary

---

### Tab Model

- Two tabs only: left tab = original report name ("Campaign Performance — Nov 25"), right tab = "Investigation" with spark icon in the tab label
- Investigation tab label: always "Investigation" — static. Anomaly name lives as the H1 inside the tab, not in the tab label (prevents 40-char truncated labels)
- Investigation tab's active state: ai-gradient as 2px underline (not `#0073ea`)
- When Investigation tab is active: content area background switches from `--color-page-bg` to `--color-ai-surface-tint` (#faf8ff)

---

### Investigation Tab Layout

Single-column, 720px max-width, centered. No persistent sidebars inside this tab.

**Section order (top → bottom):**
1. **AnomalyHeader** — anomaly title (Poppins 20 semibold) + metric callout (Poppins 32 bold + status delta) only. No AI summary here — moved below EvidenceSnapshot.
2. **EvidenceSnapshot** — live read-only table component of the triggering rows. Timestamped. Collapsed by default (80px). **Collapses to a single summary line after first scroll** ("Context: captured Nov 25 · 3 anomalous rows — tap to expand") to prevent scroll debt in long investigations.
3. **AI summary** — one-sentence interpretation, Figtree 14 italic `#676879`, spark icon prefix. Below EvidenceSnapshot — data before conclusion. "Based on" disclosure link shows which rows/values drove the summary.
4. **AIInsightCards** — full-width AI-generated prose sections, each with 2px ai-gradient left border and "Verify" ghost button
5. **InvestigationCharts** — AI-generated chart views, same 2px ai-gradient left border on container
6. **[Thread content grows here — each steering exchange adds sections below]**
7. **Action Layer** — ActionSuggestionChips + EmailDraftPanel (pinned near SteeringInput)
8. **SteeringInput** — sticky at bottom of tab. Quick-action chips above input. Content grows upward above it.

---

### Component Patterns

**AnomalyHeader**
- States: Default, loading (skeleton), acknowledged
- Anomaly title in Poppins 20 semibold. Metric callout (e.g., "CTR dropped 42%") as large number + delta badge in `status-danger`. **No AI summary here** — the AI summary lives below EvidenceSnapshot (see section order above). The header is data-only: title + metric callout.
- Delta badge: always show relative (-42%), show absolute (-0.08pp) on hover

**EvidenceSnapshot**
- States: Collapsed (default, 80px), expanded, loading
- **Live read-only table component** (not a rasterized screenshot — cell values must be selectable, screen-reader accessible, and copiable). Renders the triggering rows as frozen, non-editable data cells in a 1px `#c3c6d4` bordered card, `#f6f7fb` background. Anomalous cells have the 2px ai-gradient left border treatment. Timestamp bottom-right: "Captured Nov 25, 14:32" in Figtree 11, `#676879`. Read-only — the evidence record, not a workspace.
- Data is frozen at investigation creation time (snapshot of values at that moment), even if underlying table data updates

**AIInsightCard**
- States: Default, loading (skeleton, 240ms delay), dismissed, expanded, analyst-verified
- 2px left border in ai-gradient. Card background `#ffffff`, border `#c3c6d4`. Header: spark icon + section label in Figtree 13 semibold + "Verify" ghost button (Figtree 12, `#676879`) right-aligned.
- On "Verify" click: **opens a popover** (not immediate state change). Popover: "What did you verify this against?" — optional free-text note field + "Confirm verification" primary button + "Cancel" ghost link. Only after Confirm: border changes from ai-gradient to solid `#00c875`, spark icon → checkmark, "Verify" button disappears. Verification timestamp + optional note appear at bottom of card: "Verified by you, Nov 25, 14:47" in Figtree 11, `#676879`. This forcing function ensures verification is an action the analyst took, not a visual preference.
- Unverified content: copy-paste triggers friction prompt "This insight hasn't been verified yet. Copy anyway?"
- All numbers hyperlink to source rows/date range/aggregation method

**InvestigationChart**
- States: Default, loading, empty, steered (analyst-filtered), error
- Chart container: `#ffffff` background, 1px `#c3c6d4` border, 16px border-radius. If AI-suggested: 2px ai-gradient left border + "AI-suggested view" label in Figtree 11, `#676879`. When analyst steers ("show me by creative"): ai-gradient label replaced with "Filtered by: Creative" — analyst owns this view.
- No gridlines on bar charts; light `#ecedf5` horizontal gridlines only on time series. Axis labels: Figtree 12, `#676879`.

**SteeringInput**
- States: Idle (40px), focused (56px + gradient focus ring), processing (spinner), result-appended
- Full-width, `#ffffff` background, 1px `#c3c6d4` border, 8px radius. Placeholder: "Dig deeper... e.g., 'show me by creative' or 'compare last 14 days'" in Figtree 14, `#676879`, italic.
- 3–4 quick-action chips above input (Figtree 13, `#ecedf5` bg, `#c3c6d4` border, 6px radius), auto-generated by AI. Chips refresh after each steering action.
- After each AI response: new section shows "In response to: 'show me by creative'" in Figtree 11 italic, `#676879` — a persistent breadcrumb.

**EmailDraftPanel**
- States: Collapsed (default), expanded, edited (analyst has modified), sent-confirmation
- Collapsed: "Draft ready: Campaign Performance Alert — [Client Name]" with "Open" ghost button
- Expanded: To, Subject, Body fields pre-populated. Body uses analyst first-person voice — "I wanted to flag..." not "The AI has detected..."
- First edit: ai-gradient border replaced with `#c3c6d4`, spark icon in header disappears — content is now theirs
- CTA: "Open in email" (not "Send") — opens system mail client. Never sends from inside LEADS.
- **Gate on verification:** "Open in email" is disabled until at least one AIInsightCard is verified. If zero verified: button disabled, inline message "Verify at least one finding before drafting." If some verified, some not: draft body visually distinguishes verified content (normal text) from AI-suggested content (italic + ai-label color). A verification summary counter appears above the CTA: "3 of 5 findings verified."
- If To field fails: status-warning dot + Figtree 12 "No account contact found — add manually"

---

### Interaction Specifications

**Triggering an investigation:**
- Analyst hovers flagged row → 200ms delay → "Investigate" ghost button fades in
- Analyst clicks → Investigation tab appears with loading state ("Building investigation...")
- Content populates in sections: AnomalyHeader (≤800ms) → EvidenceSnapshot (≤1200ms) → AIInsightCards + Charts (≤2500ms)
- Each section enters: 300ms translate+opacity. Tab label shows 4px `#c084fc` pulsing dot until all sections loaded.
- Failure: single error card — spark icon, Poppins 16 semibold "Couldn't build investigation", "Try again" primary + "Back to table" ghost link

**Steering the investigation:**
- Analyst types or clicks a chip → input clears, spinner in send button → skeleton card appears at page bottom
- AI response arrives → skeleton fades out (150ms) → new section enters (300ms)
- Chips refresh to new context-relevant options

**Verifying an AI insight:**
- Click "Verify" → spark icon morphs to checkmark (150ms, no layout shift) → ai-gradient border transitions to `#00c875` over 300ms → "Verify" button disappears → verification timestamp appears
- State persists within session. If data refreshes overnight, verification does not auto-reset (requires product decision — see Open Questions)

**Anti-patterns explicitly avoided:**
- **The Oracle Problem**: AI summary at the top, data below. EvidenceSnapshot always precedes any AI insight card.
- **Premature confidence**: Numbers without derivation paths. Every metric hyperlinks to its source.
- **Email trap**: "Send" inside the product. Always "Open in email."
- **Investigation as drawer/modal**: Both tabs must coexist as equals. Tab model is load-bearing.

---

### Accessibility Specifications

1. Full keyboard path through investigation arc (steering input, chips, Verify buttons — all reachable by Tab/arrow keys)
2. AI-generated content announced to screen readers: `aria-label="AI-generated insight: [title]. Not yet verified."` → updates to "Verified by you" after verification
3. Every chart exposes a "View as table" toggle for screen readers and for export scenarios
4. Color alone never distinguishes anomalous data: ai-gradient border + "Anomalous" text label on EvidenceSnapshot cells
5. Minimum contrast for all provenance labels: Figtree 11 `#676879` on `#ffffff` = 4.6:1 (acceptable floor)

---

## DS Expert Output

### New Token Requirements

**Color tokens:**

| Token | Value | Use |
|---|---|---|
| `--color-ai-surface-tint` | `#faf8ff` | Investigation Tab background — cool near-white, distinct from page-bg (#f6f7fb) by violet hue shift |
| `--color-ai-label` | `#8486c4` | AI provenance labels, timestamps, confidence metadata (lighter than accent-indigo, heavier than ink-secondary) |
| `--color-chart-series-4` | `#8b5cf6` | Categorical chart series 4 — violet |
| `--color-chart-series-5` | `#f97316` | Categorical chart series 5 — amber-orange, distinct from status-warning |

**Motion tokens (DS-documented gap, now blocking):**

| Token | Value | Use |
|---|---|---|
| `--duration-micro` | `100ms` | Hover, tooltip |
| `--duration-transition` | `200ms` | Tab switches, panel slides |
| `--duration-state-change` | `300ms` | AI-to-analyst ownership transition |
| `--easing-enter` | `cubic-bezier(0.0, 0.0, 0.2, 1)` | Elements entering viewport |
| `--easing-exit` | `cubic-bezier(0.4, 0.0, 1, 1)` | Elements leaving |
| `--easing-state` | `ease-in-out` | State transitions (gradient fade, ownership transfer) |

---

### New Components

| Component | Purpose | Builds on | Complexity | Priority |
|---|---|---|---|---|
| `InvestigationTabShell` | Document-level two-tab shell (original report tab + Investigation tab). Loading states, AI provenance underline on active Investigation tab. | Net-new (not from tab-filter) | High | P0 — blocking |
| `AnomalyFlag` | Table row flagged variant — gradient left border, spark icon, hover "Investigate" action | table-row | Low | P0 — blocking |
| `SteeringInput` | Full-width NL input with gradient focus ring, quick-action chips, loading state | input-text (extended) | Medium | P0 — blocking |
| `AIInsightBlock` | Full-width AI content unit (prose/chart/action-list variants). Existing ai-insight-card is carousel-scoped; this fills the full content column. | ai-insight-card + card | Medium | P1 |
| `ChartContainer` | Chart wrapper with AI provenance label, dataset citation, dimension filter row | card | Medium | P1 |
| `EmailDraftComponent` | AI-drafted email with editable fields and ownership transition | card + input-text | High | P1 |
| `EvidenceSnapshot` | Frozen table row evidence record with collapse/expand | card + badge | Low–Med | P0 |
| `ActionSuggestionChip` | AI next-step chip (distinct from filter-chip — accent-indigo colors) | filter-chip (sibling) | Low | P1 |

---

### Component Modifications

| Component | Change | Breaking? |
|---|---|---|
| `table-row` | Add `flagged` variant — gradient left-border + hover "Open investigation" ghost action | No — additive |
| `input-text` | Add `ai-focus` variant — gradient border on focus ring instead of `--color-primary`. SteeringInput only. | No — additive |
| `badge-confidence` | Add `lg` size variant — `--type-body-medium` (14px/600) for use in AIInsightBlock headers | No — additive |

---

### AI Surface Design Spec

**2px gradient border use:**
- `AIInsightBlock` outer card in `complete-ai` state
- `SteeringInput` on focus (the only input using gradient focus ring)
- `InvestigationTabShell` active Investigation tab: 3px bottom-border indicator line

**1px gradient border use:**
- `EmailDraftComponent` in `ai-generated` and `in-edit` states
- `EvidenceSnapshot` expanded container

**`--color-ai-surface-tint` as background:**
- `InvestigationTabShell` content area when Investigation tab is active
- `AIInsightBlock` header strip (provenance label row)

**Never use gradient on:**
- After analyst has claimed content (gradient must never return without explicit "Reset to AI draft" action)
- Chart axes, tick labels, tooltips, data labels — even inside AI-generated charts
- Action buttons (use standard primary blue)
- The original table tab surface

**AI-to-analyst ownership transition:**
- Trigger: first keypress in an editable field, or clicking any "Confirm"/"Accept"/"Verify" action
- Animation: pseudo-element overlay technique — `::before` carrying gradient fades opacity 1→0 while `::after` carrying `--color-border` solid fades in. Duration: `--duration-state-change` (300ms), easing: `--easing-state`
- Permanence: once claimed, state persists for the session. Only "Reset to AI draft" tertiary button explicitly restores AI state.

**Count rule (risk mitigation — see DS Debt):**
Maximum 3 simultaneous gradient treatments visible in one scroll position. Tab-level background tint = primary signal; individual AIInsightBlock borders = secondary; EmailDraftComponent = tertiary.

---

### DS Debt Risks

1. **Status colors as chart series colors (highest risk):** Without dedicated chart series tokens, dev will reach for `--color-status-success` etc. Once that ships, users read neutral series as "good/bad/warning." Not recoverable through documentation — requires auditing all charts. Must add `--color-chart-series-4/5` before dev starts.

2. **ai-gradient overuse eroding trust signal:** The Investigation Tab has 6 new AI surfaces in one screen. Without the count rule (max 3 simultaneous gradient treatments per scroll position), the deliberate-interruption principle degrades into visual noise.

3. **InvestigationTabShell built as a one-off:** If the tab shell isn't promoted to the DS during this sprint, the next team building an AI-first screen will invent a different pattern. This is the navigation pattern for AI-first surfaces — must be in the DS library.

---

### DS Contribution Priority

**P0 — Blocking (must exist before dev starts):**
1. Motion tokens (`--duration-*`, `--easing-*`)
2. `InvestigationTabShell`
3. `AnomalyFlag` / table-row `flagged` variant
4. `SteeringInput`
5. `--color-ai-surface-tint` token
6. `EvidenceSnapshot`

**P1 — Can start dev with stopgap, must land before reuse:**
7. Chart categorical series tokens
8. `AIInsightBlock` formal spec
9. AI-to-analyst transition pseudo-element animation
10. `EmailDraftComponent` DS promotion
11. `badge-confidence-lg` variant
