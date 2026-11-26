# Phase 2: Architecture — Generative UI for Real-Time Reports (LEADS)

---

## ⚠️ Redirect (post-review)

After reviewing this architecture, the product designer redirected the core paradigm:

**Original approach:** AI layers (Insight Rows, Sparklines, View Mode Switcher) injected into the table — the table as the generative surface.

**Revised approach:** The table stays intact. The AI flags anomalies within it (subtle affordance). The user explicitly chooses to investigate — this opens a **separate Investigation Tab**. In that tab: no table, a fully generative interactive report (charts, AI insights, action suggestions, email drafts, evidence). The user can return to the original table at any time.

**Key shift:** The table is the *origin*, not the *destination*. The generative UI lives in a separate surface the user enters by choice. This resolves all trust/defensibility issues from Phase 1 — the original table is never touched.

The feature inventory, flows, and design specs below are superseded by Phase 3, which designs the Investigation Tab paradigm.

---

## IA — Table as Generative Surface

The table is the primary surface. AI does not add a panel — it adds modes and layers to the table itself. AI states are table states, not separate sections.

```
LEADS — Real-Time Reports
├── Report Library
│   ├── [Screen: Library Index]
│   │   ├── [State: empty — no reports created]
│   │   ├── [State: list — scheduled + ad-hoc reports]
│   │   └── [State: filtered — search/tag active]
│   └── [Screen: Scheduled Report detail — read-only, execution mode]
│       └── [State: AI-suppressed — badge: "Scheduled run · AI off"]
│
├── Table Builder
│   ├── [Screen: Query Configuration]
│   │   ├── [Panel: Dimension selector]
│   │   ├── [Panel: Metric selector]
│   │   ├── [Panel: Filter composer]
│   │   └── [Panel: Date range picker]
│   └── [Action: Run → transitions to Report Results]
│
└── Report Results  ◀ PRIMARY SURFACE — entire generative UX lives here
    ├── [Screen: Table — AI Off]
    │   ├── [Region: Results Toolbar]
    │   │   ├── [Control: AI mode toggle — off state]
    │   │   ├── [Control: Export]
    │   │   ├── [Control: Column visibility]
    │   │   └── [Control: Sort / Group]
    │   ├── [Region: Table Header Row — column labels + sort handles]
    │   ├── [Region: Table Body]
    │   │   ├── [Row: data row — idle]
    │   │   ├── [Row: data row — hover → reveals row-level actions]
    │   │   ├── [Row: data row — selected]
    │   │   └── [Row: data row — expanded / drill-down open]
    │   └── [Region: Table Footer — pagination / row count]
    │
    ├── [Screen: Table — AI Ambient]
    │   ├── [Region: Results Toolbar — AI toggle shows "AI ready"]
    │   ├── [Region: AI Signal Bar — single line, ai-gradient border]
    │   │   ├── [State: analyzing — "Reviewing results…"]
    │   │   ├── [State: ready — "3 patterns found — view suggestions"]
    │   │   └── [State: dismissed — bar collapses, toggle reverts to off]
    │   ├── [Region: Table Header Row — unchanged from AI Off]
    │   └── [Region: Table Body — unchanged from AI Off]
    │
    └── [Screen: Table — AI Active]
        ├── [Region: Results Toolbar — AI toggle shows "AI on"]
        ├── [Region: View Mode Switcher]  ◀ NEW — appears only in AI Active
        │   ├── [Tab: Table] — default, always present
        │   ├── [Tab: Chart] — AI-generated, ai-gradient indicator
        │   └── [Tab: Breakdown] — AI-generated pivot, ai-gradient indicator
        ├── [Region: Table Body — AI-augmented]
        │   ├── [Row: data row — standard]
        │   ├── [Row: Insight Row] — inline, spans full width between data rows
        │   │   ├── [State: anomaly callout — inline chart + derivation link]
        │   │   ├── [State: pattern callout — text + "Show me why"]
        │   │   └── [State: low-confidence — muted style + "uncertain" label]
        │   ├── [Column: Sparkline column] — appended right of last metric col
        │   │   ├── [State: loading — skeleton pulse]
        │   │   ├── [State: populated — 7-day sparkline per row]
        │   │   └── [State: anomaly-highlighted — ai-gradient stroke]
        │   └── [Row: data row — expanded drill-down]
        │       ├── [Panel: Derivation Drawer] — "How this was found"
        │       │   ├── [Region: Query logic — structured, one-click]
        │       │   ├── [Region: Confidence indicator]
        │       │   └── [Region: Staged action bar — Accept / Reject / Modify]
        │       └── [Panel: Sub-table] — filtered slice of same query
        ├── [Region: Chart View] — visible when Chart tab active
        │   ├── [State: loading — skeleton]
        │   ├── [State: populated — AI-generated chart]
        │   ├── [State: analyst-modified — "Edited" badge, ai-gradient gone]
        │   └── [State: low-confidence — "Low confidence" overlay, faded]
        └── [Region: Staged Changes Tray] — persistent, bottom of screen
            ├── [State: empty — hidden]
            ├── [State: has items — shows count + Accept All / Reject All]
            └── [State: committed — tray clears, table re-renders]
```

---

## Mode Model

Three states. Transitions are user-controlled or context-triggered (execution mode).

```
AI Off       → table renders normally; AI toggle shows "off"; no Signal Bar
AI Ambient   → table unchanged; Signal Bar present; "X patterns found" or "Analyzing…"
AI Active    → table augmented: Insight Rows injected, Sparkline column appended,
               View Mode Switcher visible in toolbar
AI Analyzing → Sparkline column shows skeleton pulse; Insight Row positions show
               shimmer placeholders before content populates
```

**Execution mode override:** Scheduled recurring reports open in AI Off with toggle disabled. Badge: "Scheduled run · AI off." Escape hatch: "Switch to ad-hoc" clones the report as a new ad-hoc query with identical parameters; original schedule unaffected.

---

## Key User Flows

### Flow 1: Post-Run Investigation — analyst discovers an unknown anomaly

1. Analyst configures query in Table Builder, clicks Run
2. Report Results loads; Table renders in AI Off state (AI is never auto-on)
3. After table fully loads, AI Signal Bar appears at top of results (ambient state)
   - Signal Bar uses ai-gradient left border, single line: "3 patterns detected — review"
   - Table itself is unchanged — no rows altered yet
4. Analyst clicks "review" in Signal Bar → AI transitions to Active state
5. View Mode Switcher appears in toolbar (Table / Chart / Breakdown tabs)
6. Table body augments: Insight Rows inject between data rows at anomaly positions; Sparkline column appends to table
7. Analyst scans Insight Rows — each has: anomaly label, inline mini-chart, "Show derivation" link
8. Analyst clicks "Show derivation" on one Insight Row
   → Row expands: Derivation Drawer opens inline below the row
   → Drawer shows: query logic (structured, readable), confidence score, Sub-table with the filtered slice
9. Analyst reviews — three paths:
   - → Accept: change stages in Staged Changes Tray (not committed)
   - → Reject: Insight Row collapses, dismissed, table row returns to default
   - → Modify: analyst edits a dimension/filter in the Drawer, Sub-table updates, then accepts
10. Staged Changes Tray now shows 1 staged item — analyst can Accept All or Reject All
11. Analyst clicks Accept All → query re-runs with staged changes applied; table re-renders in Table mode, AI resets to Ambient
    - → Error path: re-run fails → Toast error "Re-run failed — changes not applied"; Staged Changes Tray persists with retry action; original table remains intact

### Flow 2: Analyst rejects all AI suggestions

1. AI is Active; Insight Rows are injected; Sparkline column is visible
2. Analyst reviews each Insight Row, clicks Reject on all
3. After last Reject: Insight Rows collapse (200ms ease-in), Sparkline column fades out
4. Staged Changes Tray is empty → auto-hides
5. AI Signal Bar returns to Ambient state: "No suggestions accepted — AI standing by"
6. Table is exactly as it was post-Run — no data, no columns, no layout changed
7. Analyst can dismiss Signal Bar entirely → AI returns to Off; toggle reverts

### Flow 3: Analyst switches to Chart view and modifies it

1. AI is Active; analyst clicks Chart tab in View Mode Switcher
2. Table region slides left (250ms ease-in-out); Chart region slides in from right
3. Chart renders with ai-gradient border on the chart container
4. Analyst modifies chart: changes grouping dimension via chart controls
5. ai-gradient border disappears; "Edited" badge appears on Chart tab
6. Analyst now owns this view — it is a user-generated chart derived from the AI suggestion
7. Analyst clicks Table tab → Chart persists in background; Table returns
8. If analyst re-runs query with new filters:
   → Modal prompt: "Re-running will reset AI-generated views. Keep your edited chart?"
   → "Keep chart" saves it as a named view; "Discard" clears it

### Flow 4: Analyst in execution mode (scheduled report)

1. Analyst opens a scheduled recurring report from Report Library
2. Report Results loads in AI Off state; AI Signal Bar does not appear
3. Results Toolbar shows persistent badge: "Scheduled run — AI disabled"
4. AI toggle is visible but off with tooltip: "AI is disabled for scheduled reports. Switch to ad-hoc mode to explore."
5. If analyst wants exploration: "Switch to ad-hoc" link in badge → clones the report as a new ad-hoc query with the same parameters; original schedule unaffected

---

## Navigation Model

Paradigm: persistent left sidebar + screen-level view modes.

```
┌──────────────────────────────────────────────────────────────┐
│ SIDEBAR (persistent)         │ MAIN CONTENT AREA             │
│                              │                               │
│  Reports                     │  ┌── RESULTS TOOLBAR ──────┐  │
│  ├─ Scheduled                │  │ Run info | AI toggle |   │  │
│  └─ Ad-hoc                   │  │ [Table][Chart][Breakdown]│  │  ◀ View Mode Switcher (AI Active only)
│                              │  └────────────────────────┘  │
│  Table Builder               │                               │
│  (opens as config layer      │  ┌── AI SIGNAL BAR ────────┐  │  ◀ Ambient: 1 line, ai-gradient border
│   above results, or as       │  │ "3 patterns found…"    │  │
│   drawer from toolbar)       │  └────────────────────────┘  │
│                              │                               │
│                              │  ┌── TABLE / CHART BODY ──┐  │
│                              │  │                         │  │
│                              │  │  [data + AI layers]     │  │
│                              │  │                         │  │
│                              │  └────────────────────────┘  │
│                              │                               │
│                              │  ┌── STAGED CHANGES TRAY ─┐  │  ◀ Appears only when items staged
│                              │  │ 2 staged · Accept All  │  │
│                              │  └────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

The generative UI feature is entirely contained within the Report Results screen as a view-mode layer. No new top-level navigation. No modals. No right-side panels. The Derivation Drawer expands inline (not as a drawer), preserving the row's spatial relationship to the data it explains.

---

## Feature Inventory

### P0 — Must-have for the architecture to function

| Feature | Purpose | Primary user |
|---|---|---|
| AI mode toggle (Off / Ambient / Active) | Analyst controls when AI acts; execution-mode suppression | Ad Ops Analyst |
| AI Signal Bar | Non-intrusive ambient signal when AI has findings | Ad Ops Analyst |
| Insight Row injection | AI findings appear in-table, spatially near relevant data | Ad Ops Analyst |
| Sparkline column | Trend signal without leaving tabular view | Ad Ops Analyst |
| Derivation Drawer (inline) | Query transparency; builds analyst trust | Both |
| Staged Changes Tray | Non-destructive staging; reversibility | Both |
| Reject / dismiss all | Full graceful return to default table state | Ad Ops Analyst |
| Scheduled-run AI suppression | AI must be absent in execution mode | Ad Ops Analyst |

### P1 — Important for the full workflow

| Feature | Purpose | Primary user |
|---|---|---|
| View Mode Switcher (Table / Chart / Breakdown) | Navigate between AI-generated view types | Campaign Analyst |
| Chart view with AI-gradient container | AI-generated visualization from same query | Campaign Analyst |
| Analyst chart modification + ownership transfer | "Edited" state, ai-gradient removed | Campaign Analyst |
| Low-confidence state for Insight Rows | Structural placeholder for uncertain findings | Both |
| Multi-turn context (staged + re-run) | AI retains investigation context across filter changes | Campaign Analyst |
| Ad-hoc clone from scheduled report | Entry point to exploration from execution mode | Ad Ops Analyst |

### P2 — Enhancement

| Feature | Purpose | Primary user |
|---|---|---|
| Named view save (analyst-modified chart) | Persist analyst's modified AI view across sessions | Campaign Analyst |
| Breakdown tab (AI-generated pivot) | Third view mode for dimension-level breakdowns | Campaign Analyst |
| Confidence score visualization in Derivation Drawer | Quantified uncertainty for power users | Campaign Analyst |
| AI session history within a report run | Revisit dismissed suggestions | Campaign Analyst |

---

## States & Edge Cases

### Insight Row states
```
Loading      → shimmer placeholder, full-width, same height as data row
Populated    → anomaly label + inline mini-chart + "Show derivation" link
Expanded     → Derivation Drawer open below; Sub-table rendered
Dismissed    → collapses with 200ms ease-in; row above re-fills space
Low-confidence → muted text color, dashed ai-gradient border, "uncertain" label
```

### Staged Changes Tray states
```
Empty        → tray hidden (height 0, not layout-breaking)
Has items    → tray slides up from bottom (220ms spring); shows staged count
Committing   → spinner in Accept All button; tray locked
Committed    → tray clears; table re-renders; AI resets to Ambient
Error        → toast: "Re-run failed"; tray persists with retry
```

### Edge cases
- **Analyst rejects all**: AI Signal Bar returns to Ambient. Table state exactly as post-Run. No data altered.
- **Analyst modifies AI chart**: ai-gradient border removes. "Edited" badge appears. Re-run triggers confirmation modal before discarding.
- **Low-confidence Insight Row**: muted style (60% opacity text, dashed border). "AI is uncertain — treat as a lead, not a finding" tooltip. Confidence score prominent in Derivation Drawer.
- **10,000+ rows**: Insight Rows inject at top 10 highest-signal positions only. "Show all anomalies" control loads remaining on demand. Sparkline column uses virtual scroll.
- **Sub-table returns 0 rows**: "This filter produces no results — the pattern may be a data artifact."

---

## Open Architecture Questions

**Q1: AI activation — auto-ambient after table loads, or explicit toggle only?**
Current architecture: Signal Bar appears automatically after a table loads (ambient initiates without user action). Alternative: AI never signals until analyst first clicks the AI toggle. Auto-ambient = faster for time-pressured Ad Ops Analysts; explicit toggle = stricter "compass not driver." This is a meaningful fork.

**Q2: Insight Row positioning after re-sort — follow data row, or fixed position?**
If analyst re-sorts the table, Insight Rows can: (a) follow their data row (spatially correct, technically complex), (b) stay at original position (simpler, breaks spatial relationship after sort), or (c) live in a separate collapsible region at top (changes the core "table as surface" premise).

**Q3: View Mode Switcher scope on re-run — reset or regenerate?**
When analyst re-runs the query with new filters, should Chart and Breakdown tabs clear and regenerate, or reset to Table? Regeneration = better for iterative Campaign Analysts; clearing = simpler, avoids stale AI views.

**Q4: Derivation Drawer placement — inline expansion, right drawer, or bottom-pinned panel?**
Inline (current): preserves spatial proximity, causes layout shift in dense tables. Right drawer: avoids layout shift, breaks "table is surface" premise. Bottom-pinned panel (above Staged Changes Tray): avoids both problems but loses the row-level spatial relationship.
