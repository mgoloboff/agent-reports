# Phase 1: Framing — Generative UI for Real-Time Reports (LEADS)

---

## Strategist Output

### Problem Statement

Media analysts on LEADS are trapped in a declaration-first query model: before they can get an answer, they must already know the question. The core flow — source → dimensions → metrics → filters → Run — works for recurring, pre-defined reports but breaks down entirely for investigation. When something looks wrong in a campaign (a sudden CTR drop, an anomalous spend spike), the platform offers no path forward except manually rebuilding the query with different parameters. The result is the Excel export pattern: analysts pull raw data out and do exploratory work where the tool lets them ask questions iteratively. This is the gap the generative UI feature must close — not faster report-building for known questions, but a path to insight when the analyst doesn't yet know what they're looking for.

---

### User Segments (prioritized)

**Priority 1 — Ad Operations Analyst (triage-mode user)**
Role: Day-to-day campaign health monitoring, line item troubleshooting. Context: Working under time pressure — something underperformed overnight, a client is asking why. Currently: runs a standard report, spots an anomaly, exports to Excel to slice by additional dimensions manually. This is the user most damaged by the declaration-first model and most likely to adopt AI-guided investigation if it surfaces the right next question fast.

**Priority 2 — Campaign Performance Analyst (pattern-hunter)**
Role: Deeper analytical work — identifying trends across campaigns, comparing performance across publishers or creatives. Context: Less time-pressured, more exploratory. Currently: builds complex multi-filter reports from memory, often iterates 5–8 times before reaching a useful view. Would benefit from AI that surfaces query suggestions based on data shape, not just user intent.

**Secondary — Reporting Lead / Senior Analyst**
Role: Owns report templates, trains junior analysts, fields stakeholder data requests. Context: Spends significant time building reports for others. Would benefit from proactive insight digests and reusable AI-driven templates. Not the primary design target for V1 — their jobs-to-be-done skew toward publication and sharing, not investigation.

---

### Stakeholder Map

- **End users (analysts):** Direct value recipients — adoption depends on trust and speed, not just capability
- **Ad ops managers / team leads:** Buyers who evaluate whether the tool reduces analyst burden; key sponsors for internal rollout
- **Media agency clients / advertisers:** External clients whose data is in LEADS — will want to know what the AI "sees" and whether it can access cross-client data [UNKNOWN — assumption: data isolation per client account exists at the platform level]
- **MinuteMedia product and engineering teams:** Own the semantic layer, data model, and AI infrastructure; veto power over scope via technical feasibility
- **Data / BI team:** Owns the underlying data definitions and metric logic — accuracy of AI output depends on how well the semantic layer is documented
- **Sales / CS teams:** Will position this feature in competitive deals; need a crisp story, not a research preview
- **Legal / Compliance:** In media/ad tech, AI-surfaced recommendations touching spend data may require explainability and audit logging — especially for agency clients under SOC 2 or similar

---

### Success Metrics

**Leading indicators (early signal within 4–8 weeks):**
1. AI-generated query suggestions accepted rate — the percentage of AI-proposed query modifications or drill-downs that users apply versus dismiss. Target: >40% acceptance indicates the suggestions are contextually relevant.
2. Time from report-run to analyst's next query iteration — if generative UI shortens this (currently unmeasured [UNKNOWN]), it proves the investigation loop is accelerating.
3. Post-run Excel export rate on sessions that engaged with the AI feature versus those that did not — the most direct measure of displacement.

**Lagging indicators (8–16 weeks):**
4. Reduction in support tickets and CS escalations of the form "how do I build a report for X" — if AI guides analysts to the right query, this category of questions drops.
5. Feature retention at week 4 (analysts who used generative UI once and are still using it 4 weeks later) — the stickiness signal that separates a demo feature from a workflow change.

---

### Constraints & Non-Starters

**Technical:**
- AI-generated queries must resolve through the existing query engine — no parallel data path
- Response latency for AI suggestions must be within perceived "near-instant" threshold; anything that feels slower than a manual query run will be abandoned
- Cross-client data isolation is non-negotiable; the AI context window must be scoped to the authenticated client's data only [ASSUMED]

**Business:**
- Cannot deprecate or visually subordinate the existing Table Builder flow — it has strong adoption (4-min average task time, 5% error rate) and displacing it creates regression risk
- The ai-gradient visual language from the Customer Intelligence DS is the designated AI affordance token — the generative UI must use it, not introduce new visual signifiers for AI surfaces

**Legal / Audit:**
- Every AI-suggested action that touches report configuration must be logged — enterprise clients in ad tech operate under audit requirements [ASSUMED based on domain norms]
- AI output cannot be presented as ground truth; generated queries and insights must be presented as suggestions, not conclusions

**Out of scope (V1):**
- Natural language query generation from scratch (too high hallucination risk without a validated semantic layer)
- AI-generated narrative summaries of report results for external client sharing
- Cross-report insight correlation (requires a cross-session memory model not implied by current architecture)

---

### Strategic Tensions

**1. Speed of insight vs. explainability of AI reasoning**
Ad ops analysts need answers in under 2 minutes. But enterprise clients — especially agencies accountable to their own clients — will ask "why did the AI flag this?" An AI surface that is fast but opaque will fail in sales reviews and client QBRs. The design must make the reasoning inspectable without making it mandatory to read before acting. The Hex AI model (every answer has an inspectable thread) and Omni (SQL visible alongside natural language) are the reference patterns.

**2. Proactive surfacing vs. cognitive intrusion**
Analysts doing focused, deadline-driven work are not looking for a co-pilot that talks back unprompted. Insight surfacing that activates at the wrong moment — during active filter configuration, mid-query — will be perceived as noise and dismissed. The timing and trigger model (when AI activates, how it enters the view) is a first-class design decision, not a polish question.

**3. AI-native interaction vs. analyst trust baseline**
These users came from Excel. The 35% → 5% error rate improvement came from making the query flow more structured and predictable, not more open-ended. Introducing a generative layer that feels probabilistic or "magic" risks eroding the confidence analysts have built in the platform. The AI surface must feel like a trusted colleague suggesting next steps — not an oracle generating answers they can't verify.

---

### Open Strategic Questions

1. What is the most common investigation pattern that ends in an Excel export? Is it dimensional slicing, metric comparison, or time-series anomaly chasing?
2. How well-documented and accurate is the existing semantic layer / data model?
3. Do analysts trust AI-generated output enough to act without reviewing the underlying query logic?
4. Is the Excel export behavior driven by LEADS feature gaps or by organizational norms?
5. Who are the internal champions for this feature at the client org level, and what does their success story look like?

---

### Strategic Recommendation

The smallest meaningful version of this feature is not a chat panel. It is a **contextual insight trigger** that activates at the one moment every analyst shares: immediately after a report runs.

The trigger appears as a subtle ai-gradient-bordered suggestion strip below the results table — not a modal, not a sidebar, not a persistent panel. It surfaces 2–3 natural-language observations anchored to the specific result set ("Campaign X is 43% below the average CTR for this placement type in this date range — want to see it broken down by creative?"), each paired with a one-click query that pre-populates the filter/dimension configuration.

This approach:
- Proves the core value proposition (AI finds what analysts didn't know to look for) without requiring a new interaction paradigm
- Operates at the post-Run moment where cognitive load is lowest and the analyst is already in "what does this mean?" mode
- Uses the existing query engine — no new data path
- Gives the design team a testable surface to measure acceptance rate before committing to a full generative UI architecture
- Respects the trust baseline — the analyst sees a specific, inspectable question rather than an open-ended oracle

What this deliberately is not: a chat assistant, a full natural-language query interface, or a proactive notification system. Those are phase 2 problems, contingent on what phase 1 teaches about analyst behavior and AI suggestion quality.

---

## Researcher Output

### 1. Mental Models Synthesis

**The spreadsheet as cognitive home base**

These analysts migrated from Excel but have not abandoned the mental model it instilled. The 25% residual export rate is not a UX failure — it is evidence that "local possession of data" remains a trust signal. Data on their machine, in a format they control, cannot be changed by the platform. This model runs deep: the analyst is the author of the numbers, and the platform is a retrieval mechanism.

Inferred: media/ad ops analysts operate in an accountability chain. Campaign data is billed against. A wrong number is not a UX inconvenience — it is a client dispute. The analyst's professional identity is inseparable from data accuracy.

**The investigation as manual drill-down**

The dominant investigation mental model is spatial: start broad, go narrow. Aggregate metric → slice by dimension → isolate anomaly → form hypothesis → slice again to confirm. This is an iterative, step-by-step process where the analyst is always in control of the next move.

For AI specifically, inferred from competitive landscape context: analysts in comparable products (Looker, Hex) approach AI as a "smart colleague who also knows the data schema." They want to ask a question and get a verifiable answer, not receive a decision. The expected interaction model is: AI suggests, analyst confirms or rejects. Any pattern where AI acts without an explicit request will trigger skepticism.

**What "AI help" means to this user**

The mental model for AI assistance is closest to autocomplete-for-queries rather than autonomous agent. Desired: AI surfaces the question they should be asking ("CTR dropped 18% in this segment, do you want to see it by creative?"). Feared: AI changes what they were looking at without telling them.

---

### 2. Job-to-be-Done Analysis

| Job | Current system handles it? | Generative UI opportunity | Priority |
|---|---|---|---|
| **Investigation**: "Why did metric X drop?" | Partial. Analyst must manually hypothesize and slice. No proactive anomaly surface. | Highest. AI can suggest dimensions to slice, surface correlated anomalies, propose hypotheses. | 1 |
| **Validation**: "Did I set this up right?" | Implicit. Error rate dropped from 35% to 5%, but validation is not a first-class feature. | High. AI can catch configuration errors before Run. | 2 |
| **Monitoring**: "Is everything normal today?" | Partial. Schedule/share features exist, but require the analyst to define "normal." | Moderate. Alert fatigue risk if not precision-tuned. | 3 |
| **Reporting**: "Build and share a report for stakeholders." | Well-served by Table Builder, save, and share. | Lower. AI encroaching here risks threatening professional identity. | 4 |

**Implicit fifth job: Orientation after a gap.** An analyst returning to a report after days away needs to reestablish context. No current feature handles this. Inferred from domain knowledge about interrupted analytical workflows.

---

### 3. Competitive Pattern Extraction

**Patterns across three or more products:**
- Conversational activation as entry point: Omni, Looker, Ask Ad Manager, Hex all require user initiation. Conservative, low-surprise, at the cost of discoverability.
- Transparency of the generated query: Hex and Looker Gemini both surface the underlying query. Core trust mechanism for analysts who must defend their numbers.
- Non-destructive suggestion, not execution: Ask Ad Manager auto-loads filters as suggestion, not a commit. Looker shows changes in Explore before affecting the saved view.
- Persistent multi-turn context: Ask Ad Manager and Hex maintain session state so follow-up questions build on prior context.

**What none of them do — potential differentiators:**
- Proactive surface of unknown unknowns: every product requires analyst initiation. No product has genuine "here is something in your data you did not know to look for" capability that activates without a prompt.
- AI action audit trail visible at the report level: no persistent record of AI actions attached to the report artifact. For a platform with share/schedule features, an AI change log would address a critical accountability gap.
- Graceful mode switching: no product has an explicit "AI is not confident here, switching to manual" state. When AI hits the edge of its capability, the experience degrades silently.

---

### 4. Mental Model Risks

**"Where did my table go?"** — Generative UI that replaces or reshapes the results table removes the analyst's reference point. Impact: immediate task abandonment.

**"I can't tell what the AI changed."** — If AI modifies a filter and the analyst shares the report with a client, they lose professional accountability. Impact: loss of platform trust, reversion to Excel for stakeholder deliverables.

**"The AI is guessing and I have to defend the numbers."** — Analysts in ad ops are accountable in ways most BI users are not. An AI-surfaced insight without a visible, verifiable query is unusable. Impact: AI features ignored or actively disabled.

**"This is not my report anymore."** — The report-as-artifact has authorship meaning. Generative UI that reshapes report structure could feel like loss of ownership. Impact: resistance to AI features specifically in the reporting job.

**"The AI activated and I do not know why."** — The moment generative UI activates needs to be legible. If the interface shifts without a visible cause, it creates the same anxiety as an application crash. Impact: pervasive low-level anxiety about platform reliability.

**Multi-stakeholder collision risk:** Managers interpreting AI-assisted work as evidence the analyst's role is automatable. This is not a UX problem — it is a positioning problem the product design must anticipate.

---

### 5. Research Gaps (by risk)

**Gap 1 (highest risk): Analyst error tolerance threshold**
How much AI inaccuracy will these analysts tolerate? Ad ops data is billed against — a hallucinated insight costs client trust and potentially money. Impact if wrong: shipping a feature analysts cannot use professionally, leading to rapid abandonment.

**Gap 2 (high risk): Exploration mode vs. execution mode behavior**
When are analysts in open-ended investigation vs. committed execution (running a known report on a schedule)? These modes require fundamentally different AI behaviors. Impact if wrong: AI features that work in demos fail in daily use.

**Gap 3 (high risk): Investigation narration and hypothesis tracking**
Do analysts externalize their investigative process (notes, Slack, spreadsheets) or keep it in their head? Impact if wrong: investigation features designed around an assumed workflow that does not match how analysts actually think.

**Gap 4 (moderate risk): Report approval and sign-off dynamics**
Who reviews a report before it goes to a client? If there is a manager or QA step, AI-assisted content needs a human-review checkpoint. Impact if wrong: AI-generated insights that bypass a review step create platform liability.

**Gap 5 (moderate risk): How analysts currently handle data uncertainty**
Do analysts have a practice for flagging uncertain data? Impact if wrong: confidence indicators that are either invisible in practice or misread as validation.

---

### 6. Recommended Research Methods

**Gap 1 (error tolerance):** Concept test with fabricated AI outputs at varying accuracy levels. 3-4 days, 5-6 analyst participants. Output: tolerance threshold map by job type.

**Gap 2 (exploration vs. execution):** Session log analysis + brief intercept survey. 2-3 days. Analyze session behavior (new vs. returning reports, filter changes, time on page). Output: behavioral segmentation of session types with rough frequency distribution.

**Gap 3 (investigation narration):** Contextual inquiry or screen-share observation during a live investigation. 4-6 days, 3-4 participants. Output: current-state investigation journey map showing full ecosystem of tools and mental steps.

---

### Quick Heuristics for the Design Team

1. **The query is the product, not the answer.** Every AI-generated finding must expose its derivation in one click, not buried in a debug panel.
2. **Generative UI should extend the investigation loop, not restart it.** AI suggestions appear alongside the existing table, not instead of it. Mental model: "AI found something over here," not "AI rebuilt your view."
3. **Distinguish between AI as compass and AI as driver.** This user group wants compass. Any driver behavior — even subtle, like auto-applying a filter — requires explicit opt-in and instant reversibility.
4. **The stakeholder delivery job is off-limits for autonomous AI action.** Any AI contribution to a finalized report must be explicitly attributed and human-approved.
5. **Silence is not a safe default during execution mode.** A visible "AI suggestions off" state reduces background anxiety even when AI is doing nothing.
