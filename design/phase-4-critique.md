# Phase 4: Critique — Investigation Tab (LEADS)

---

## Findings (ranked by severity)

---

**1. CRITICAL — "Verify" is a one-click liability, not a trust mechanism**
- **What is wrong:** The AIInsightCard verification flow reduces a trust-critical action to a single click. An analyst under deadline pressure will click "Verify" to clear the AI styling — without actually verifying anything. The green border then communicates verified accuracy to anyone who sees the screen. This inverts the trust constraint: the design intends to protect the analyst, but it creates a paper trail that attributes unverified AI output to the analyst.
- **Where:** Phase 3, AIInsightCard verification spec.
- **Fix:** Verification must require the analyst to do something that constitutes a check. Minimum: a popover asking "What did you verify this against?" with an optional free-text note field and a confirmation button. The timestamp and checkmark only appear after that dialog is dismissed.

---

**2. CRITICAL — EmailDraftPanel can send unverified AI content to a client with one click**
- **What is wrong:** The panel is pre-populated with AI-generated content and surfaces "Open in email" with no gate. Phase 1 states explicitly: "Nothing the AI generates can be presented to a client without analyst verification." There is no mechanism preventing the analyst from sending AI-drafted numbers to a client before verifying any findings.
- **Where:** Phase 3, EmailDraftPanel spec; Phase 1, trust constraints.
- **Fix:** Gate "Open in email" on verification status. If zero cards verified: button disabled with "Verify at least one finding before drafting." If some verified, some not: draft must visually distinguish verified from AI-suggested content. A verification summary ("3 of 5 findings verified") must appear before the analyst can send.

---

**3. CRITICAL — EvidenceSnapshot as "frozen screenshot" is architecturally wrong**
- **What is wrong:** Phase 3 describes EvidenceSnapshot as a "frozen read-only screenshot of the triggering table rows" and Phase 4 DS lists it as a P0 blocking component. These are incompatible. A rasterized screenshot is an asset, not a component — inaccessible to screen readers, cell values can't be selected or copied, and it provides no semantic provenance if data is challenged by a client.
- **Where:** Phase 3, EvidenceSnapshot spec; DS P0 blocking list.
- **Fix:** EvidenceSnapshot must be a live read-only table component, not a screenshot. It renders the triggering rows as frozen, non-editable data cells with an explicit timestamp. Cell values are selectable, screen-reader accessible, and self-explaining.

---

**4. HIGH — Fixed document header creates scroll debt that breaks the living thread model**
- **What is wrong:** AnomalyHeader → EvidenceSnapshot → AIInsightCards → InvestigationCharts is a fixed static block at the top of every investigation. Every time the analyst returns to a long investigation, they must scroll past this entire block to reach the thread. For an investigation with 20 steering exchanges over three days, this is severe scroll debt. The layout is a document structure with a conversation appended at the bottom, not a living thread.
- **Where:** Phase 3, Investigation Tab layout spec.
- **Fix:** The fixed header should collapse. AnomalyHeader stays pinned as a single row (title + metric delta + timestamp). EvidenceSnapshot, initial AIInsightCards, and initial Charts collapse into a summary disclosure ("Context: 3 findings, 2 charts — tap to expand") after the analyst has scrolled past them. When the analyst returns to the tab, viewport restores to last scroll position, not the top.

---

**5. HIGH — AnomalyFlag entry point fails in dense tables with many flagged rows**
- **What is wrong:** No cap on simultaneous AnomalyFlags. In media/ad ops, 15-20 flagged rows simultaneously is realistic during a campaign anomaly event. Every flagged row carries a gradient border — the table becomes visually dominated by AI signal. The ghost button (hover, 200ms delay) is not a reliable discovery mechanism under time pressure and reads as disabled.
- **Where:** Phase 3, AnomalyFlag entry point spec.
- **Fix:** Cap simultaneous AnomalyFlags at 3-5 highest-confidence flags, with a "Show more anomalies" affordance. Move the spark icon adjacent to the anomalous cell value, not the rightmost column. Replace the ghost button with a visible secondary button on row hover.

---

**6. HIGH — No tab management model for parallel investigations**
- **What is wrong:** Phase 2 finalizes that multiple investigation tabs can be open in parallel. Phase 3 specifies nothing about how these tabs are labeled, organized, or managed. No close action, no resolved state, no way to manage more than 3 tabs.
- **Where:** Phase 2, Architecture decision; Phase 3, Investigation Tab spec.
- **Fix:** Tab labels need a consistent naming convention — campaign name + metric + date, editable. Tabs need a close action with "Mark as resolved / Leave open" choice. A tab management surface listing all open investigations with last-updated timestamps is necessary for more than 3 parallel investigations.

---

**7. HIGH — Investigation resume state is undefined**
- **What is wrong:** The brief states the analyst can return at any time and continue. Phase 3 specifies nothing about what they see when they return after a gap. No distinction between content from original session vs. subsequent sessions. No orientation for a thread with 40 cards across 5 sessions.
- **Where:** Phase 3, Investigation Tab layout spec.
- **Fix:** Add session dividers — subtle timestamp lines marking each session boundary. When the analyst returns, an optional AI summary of the prior session ("Last session: you confirmed the CTR drop was publisher-side, 2 findings verified") appears as a dismissable banner above the SteeringInput.

---

**8. MEDIUM — AnomalyHeader AI summary precedes evidence**
- **What is wrong:** AnomalyHeader contains an AI-generated one-sentence summary positioned before EvidenceSnapshot. An AI conclusion that precedes the data reads as presumptuous. No derivation trail on the summary.
- **Where:** Phase 3, AnomalyHeader spec.
- **Fix:** Move AI summary below EvidenceSnapshot. Add "Based on" disclosure showing which rows and values drove the summary.

---

**9. MEDIUM — --color-ai-surface-tint has no dark mode; #00c875 is not a semantic token**
- **What is wrong:** #faf8ff has no dark mode counterpart. In dark mode it produces extreme contrast. #00c875 for verified state is hardcoded — if DS updates the positive green, verified borders will not inherit the change.
- **Where:** Phase 3 and DS tokens.
- **Fix:** Define --color-ai-surface-tint for both modes (dark: low-opacity ai-gradient on standard surface). Replace #00c875 with --color-status-positive or define --color-verified as a semantic alias.

---

**10. MEDIUM — Gradient animation complexity not flagged as implementation risk**
- **What is wrong:** The pseudo-element gradient animation is specified per-component but not as a shared primitive. For 8 new components all using this pattern, implementation inconsistency is likely.
- **Where:** Phase 3, ownership transition spec; DS P0 list.
- **Fix:** Add gradient border animation to P0 DS as a shared utility class/mixin all 8 components inherit.

---

**11. MEDIUM — Max-3 gradient treatments rule has no enforcement mechanism**
- **What is wrong:** "Max 3 simultaneous gradient treatments visible in one scroll position" — violated immediately if a steering prompt generates 5 AIInsightCards. No component or interaction mechanism enforces this.
- **Where:** Phase 3, AI surface count rule.
- **Fix:** Either remove the rule and accept visual density, or implement progressive gradient reveal via Intersection Observer (cards beyond the third reveal gradient border on scroll-into-view).

---

**12. LOW — Quick-action chips content source unspecified**
- **What is wrong:** Whether chips are AI-generated, static, or analyst-defined is unspecified. Each has different DS and trust implications.
- **Fix:** Specify source. If AI-generated, they need ai-gradient treatment.

---

**13. LOW — EmailDraftPanel sync state after "Open in email" undefined**
- **What is wrong:** After "Open in email," the draft exists in two places. If the analyst re-opens the panel after adding more findings, it's unclear whether a new draft is generated or the last state is preserved.
- **Fix:** Define: either a new draft regenerates from current verified findings (with "Regenerate" action) or the panel shows last-generated state.

---

**14. LOW — No feedback loop on AnomalyFlag quality**
- **What is wrong:** No mechanism for analyst to signal a flagged anomaly is a known data pattern or expected variance. AI has no feedback loop and will continue flagging false positives.
- **Fix:** Add "Dismiss / Expected — not an anomaly" action on AnomalyFlag. Table stakes for any AI-flagging feature.
