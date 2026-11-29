"use client";

import { useState } from "react";

// ─── Mock Data ───────────────────────────────────────────────────────────────

const EVIDENCE_ROWS = [
  { campaign: "Nike Q4 Retargeting", platform: "DV360", impressions: "2,847,392", clicks: "12,340", ctr: "0.43%", anomaly: false },
  { campaign: "Nike Q4 Retargeting", platform: "TTD", impressions: "1,923,847", clicks: "3,201", ctr: "0.17%", anomaly: true },
  { campaign: "Nike Q4 Retargeting", platform: "Amazon DSP", impressions: "987,234", clicks: "1,644", ctr: "0.17%", anomaly: true },
  { campaign: "Nike Q4 Retargeting", platform: "Xandr", impressions: "654,219", clicks: "1,090", ctr: "0.17%", anomaly: true },
];

const AI_INSIGHTS = [
  {
    id: 1,
    title: "Platform-specific CTR collapse",
    body: "The 60% CTR drop is isolated to TTD, Amazon DSP, and Xandr — DV360 is unaffected at 0.43%. This strongly suggests a creative or frequency issue on the affected DSPs rather than a campaign-level audience problem.",
  },
  {
    id: 2,
    title: "Timing correlation: frequency cap change",
    body: "The drop aligns with a frequency cap update applied Nov 24 at 09:14 UTC across TTD and Amazon DSP. Xandr inherited the same third-party data segment on the same date. DV360 uses a separate frequency cap configuration.",
  },
  {
    id: 3,
    title: "Creative fatigue signal",
    body: "Average frequency for the affected placements hit 8.3x over 7 days — above the 6x internal threshold. Click-through probability at this frequency for retargeting typically drops 40–65% in comparable campaigns.",
  },
];

const CHIPS = [
  "Show me by creative",
  "Compare last 14 days",
  "Break down by device",
  "Show top performing DSPs",
];

// ─── Spark Icon ───────────────────────────────────────────────────────────────

function SparkIcon({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} aria-hidden>
      <path
        d="M7 1L8.5 5.5H13L9.25 8.25L10.5 13L7 10.25L3.5 13L4.75 8.25L1 5.5H5.5L7 1Z"
        fill="url(#sparkGrad)"
      />
      <defs>
        <linearGradient id="sparkGrad" x1="1" y1="1" x2="13" y2="13" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c084fc" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M2 7L5.5 10.5L12 3.5" stroke="#00c875" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Mini Bar Chart ───────────────────────────────────────────────────────────

function MiniBarChart() {
  const data = [
    { label: "DV360", value: 0.43, color: "#0073ea" },
    { label: "TTD", value: 0.17, color: "#d83a52" },
    { label: "Amazon", value: 0.17, color: "#d83a52" },
    { label: "Xandr", value: 0.17, color: "#d83a52" },
  ];
  const max = 0.5;

  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <span style={{ fontFamily: "var(--font-figtree)", fontSize: 12, color: "#676879", width: 56, flexShrink: 0 }}>
            {d.label}
          </span>
          <div className="flex-1 h-5 bg-[#f0f1f7] rounded overflow-hidden">
            <div
              className="h-full rounded transition-all"
              style={{ width: `${(d.value / max) * 100}%`, background: d.color }}
            />
          </div>
          <span style={{ fontFamily: "var(--font-figtree)", fontSize: 12, color: "#323338", width: 36, textAlign: "right" }}>
            {d.value}%
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Line Sparkline ───────────────────────────────────────────────────────────

function TimeSeriesChart() {
  const dv360 = [0.42, 0.44, 0.43, 0.45, 0.42, 0.43, 0.44, 0.43];
  const ttd =   [0.41, 0.40, 0.39, 0.38, 0.22, 0.18, 0.17, 0.17];

  const w = 520;
  const h = 100;
  const pad = { l: 32, r: 16, t: 8, b: 24 };
  const chartW = w - pad.l - pad.r;
  const chartH = h - pad.t - pad.b;

  const toX = (i: number) => pad.l + (i / (dv360.length - 1)) * chartW;
  const toY = (v: number) => pad.t + (1 - (v - 0) / 0.5) * chartH;

  const path = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(v)}`).join(" ");

  const labels = ["Nov 18", "Nov 19", "Nov 20", "Nov 21", "Nov 22", "Nov 23", "Nov 24", "Nov 25"];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ overflow: "visible" }}>
      {/* Gridlines */}
      {[0.1, 0.2, 0.3, 0.4, 0.5].map((v) => (
        <line key={v} x1={pad.l} x2={w - pad.r} y1={toY(v)} y2={toY(v)} stroke="#ecedf5" strokeWidth="1" />
      ))}
      {/* Y-axis labels */}
      {[0.2, 0.4].map((v) => (
        <text key={v} x={pad.l - 4} y={toY(v) + 4} fontSize="10" fill="#676879" textAnchor="end" fontFamily="var(--font-figtree)">
          {v}%
        </text>
      ))}
      {/* DV360 line */}
      <path d={path(dv360)} fill="none" stroke="#0073ea" strokeWidth="2" strokeLinejoin="round" />
      {/* TTD line */}
      <path d={path(ttd)} fill="none" stroke="#d83a52" strokeWidth="2" strokeLinejoin="round" strokeDasharray="4 2" />
      {/* Drop marker */}
      <circle cx={toX(4)} cy={toY(ttd[4])} r="4" fill="#d83a52" />
      <line x1={toX(4)} x2={toX(4)} y1={pad.t} y2={h - pad.b} stroke="#d83a52" strokeWidth="1" strokeDasharray="3 2" opacity="0.4" />
      {/* X-axis labels */}
      {labels.map((l, i) => (
        i % 2 === 0 && (
          <text key={l} x={toX(i)} y={h - 4} fontSize="10" fill="#676879" textAnchor="middle" fontFamily="var(--font-figtree)">
            {l}
          </text>
        )
      ))}
      {/* Legend */}
      <rect x={pad.l} y={pad.t} width="8" height="2" fill="#0073ea" />
      <text x={pad.l + 12} y={pad.t + 5} fontSize="10" fill="#676879" fontFamily="var(--font-figtree)">DV360</text>
      <rect x={pad.l + 56} y={pad.t} width="8" height="2" fill="#d83a52" />
      <text x={pad.l + 68} y={pad.t + 5} fontSize="10" fill="#676879" fontFamily="var(--font-figtree)">TTD (affected)</text>
    </svg>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function InvestigationPage() {
  const [evidenceExpanded, setEvidenceExpanded] = useState(false);
  const [verifiedIds, setVerifiedIds] = useState<Set<number>>(new Set());
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [verifyNote, setVerifyNote] = useState("");
  const [emailExpanded, setEmailExpanded] = useState(false);
  const [emailEdited, setEmailEdited] = useState(false);
  const [emailBody, setEmailBody] = useState(
    `Hi Jordan,\n\nI wanted to flag an anomaly we caught on the Nike Q4 Retargeting campaign.\n\nCTR dropped 60% on TTD, Amazon DSP, and Xandr starting Nov 24 — from 0.41% to 0.17% — while DV360 remained stable at 0.43%. The drop correlates with a frequency cap update applied Nov 24 at 09:14 UTC. Average frequency hit 8.3x over 7 days, above our 6x threshold.\n\nI've verified the platform-specific collapse and the timing correlation. I'd recommend pausing the frequency cap change and running a creative refresh on the affected DSPs.\n\nLet me know if you'd like to hop on a call.\n\nBest,\nAlex`
  );
  const [steeringInput, setSteeringInput] = useState("");
  const [threadItems, setThreadItems] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"report" | "investigation">("investigation");

  const verifiedCount = verifiedIds.size;
  const canOpenEmail = verifiedCount >= 1;

  function handleVerifyClick(id: number) {
    setVerifyingId(id);
    setVerifyNote("");
  }

  function handleConfirmVerify() {
    if (verifyingId !== null) {
      setVerifiedIds((prev) => new Set([...prev, verifyingId]));
    }
    setVerifyingId(null);
    setVerifyNote("");
  }

  function handleSteer(text: string) {
    if (!text.trim()) return;
    setThreadItems((prev) => [...prev, text]);
    setSteeringInput("");
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#f6f7fb", fontFamily: "var(--font-figtree)" }}>

      {/* Tab Bar */}
      <div
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #c3c6d4",
          display: "flex",
          alignItems: "stretch",
          paddingLeft: 24,
          gap: 0,
        }}
      >
        {/* Report Tab */}
        <button
          onClick={() => setActiveTab("report")}
          style={{
            padding: "12px 20px",
            fontSize: 13,
            fontFamily: "var(--font-figtree)",
            fontWeight: activeTab === "report" ? 600 : 400,
            color: activeTab === "report" ? "#323338" : "#676879",
            background: "none",
            border: "none",
            borderBottom: activeTab === "report" ? "2px solid #0073ea" : "2px solid transparent",
            cursor: "pointer",
            transition: "all 150ms ease",
          }}
        >
          Campaign Performance — Nov 25
        </button>

        {/* Investigation Tab */}
        <button
          onClick={() => setActiveTab("investigation")}
          style={{
            padding: "12px 20px",
            fontSize: 13,
            fontFamily: "var(--font-figtree)",
            fontWeight: activeTab === "investigation" ? 600 : 400,
            color: activeTab === "investigation" ? "#323338" : "#676879",
            background: "none",
            border: "none",
            borderBottom: activeTab === "investigation"
              ? "3px solid #818cf8"
              : "2px solid transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <SparkIcon size={13} />
          Investigation
        </button>

        <div style={{ flex: 1 }} />

        {/* Detach button */}
        <button
          title="Open in separate window"
          style={{
            padding: "12px 16px",
            color: "#676879",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
            <path d="M5 2H2v9h9V8M8 2h3v3M11 2L6.5 6.5" stroke="#676879" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Investigation Content */}
      <div
        style={{
          flex: 1,
          background: "#faf8ff",
          paddingBottom: 120,
          overflowY: "auto",
        }}
      >
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 24px" }}>

          {/* ── 1. AnomalyHeader ──────────────────────────────────────── */}
          <section style={{ marginBottom: 24 }}>
            <h1
              style={{
                fontFamily: "var(--font-poppins)",
                fontSize: 20,
                fontWeight: 600,
                lineHeight: "28px",
                color: "#323338",
                marginBottom: 12,
              }}
            >
              Nike Q4 Retargeting — CTR collapse on 3 DSPs
            </h1>

            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span
                style={{
                  fontFamily: "var(--font-poppins)",
                  fontSize: 32,
                  fontWeight: 700,
                  lineHeight: "40px",
                  color: "#323338",
                }}
              >
                0.17%
              </span>
              <span
                style={{
                  fontFamily: "var(--font-figtree)",
                  fontSize: 14,
                  lineHeight: "20px",
                  color: "#d83a52",
                  fontWeight: 500,
                }}
              >
                −60% CTR
              </span>
              <span
                style={{
                  fontFamily: "var(--font-figtree)",
                  fontSize: 12,
                  color: "#676879",
                }}
              >
                vs. prior 7-day avg · TTD, Amazon DSP, Xandr
              </span>
            </div>
          </section>

          {/* ── 2. EvidenceSnapshot ───────────────────────────────────── */}
          <section style={{ marginBottom: 24 }}>
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #c3c6d4",
                borderRadius: 8,
                overflow: "hidden",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderBottom: evidenceExpanded ? "1px solid #c3c6d4" : "none",
                  background: "#f6f7fb",
                  cursor: "pointer",
                }}
                onClick={() => setEvidenceExpanded((v) => !v)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <SparkIcon size={12} />
                  <span
                    style={{
                      fontFamily: "var(--font-figtree)",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#676879",
                    }}
                  >
                    Evidence Snapshot
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-figtree)",
                      fontSize: 11,
                      color: "#8486c4",
                      marginLeft: 4,
                    }}
                  >
                    Captured Nov 25, 14:32 · 3 anomalous rows
                  </span>
                </div>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  style={{ transform: evidenceExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 200ms ease" }}
                >
                  <path d="M3 5l4 4 4-4" stroke="#676879" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Collapsed summary */}
              {!evidenceExpanded && (
                <div
                  style={{
                    padding: "10px 16px",
                    fontFamily: "var(--font-figtree)",
                    fontSize: 13,
                    color: "#676879",
                    cursor: "pointer",
                  }}
                  onClick={() => setEvidenceExpanded(true)}
                >
                  Context: Campaign Performance — Nov 25 · 3 anomalous rows —{" "}
                  <span style={{ color: "#0073ea" }}>tap to expand</span>
                </div>
              )}

              {/* Expanded table */}
              {evidenceExpanded && (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f6f7fb" }}>
                        {["Campaign", "Platform", "Impressions", "Clicks", "CTR"].map((h) => (
                          <th
                            key={h}
                            style={{
                              padding: "8px 12px",
                              textAlign: "left",
                              fontFamily: "var(--font-figtree)",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#676879",
                              borderBottom: "1px solid #c3c6d4",
                              letterSpacing: "0.04em",
                              textTransform: "uppercase",
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {EVIDENCE_ROWS.map((row, i) => (
                        <tr
                          key={i}
                          style={{
                            borderBottom: "1px solid #ecedf5",
                            position: "relative",
                          }}
                        >
                          <td
                            style={{
                              padding: "9px 12px",
                              fontFamily: "var(--font-figtree)",
                              fontSize: 13,
                              color: "#323338",
                              ...(row.anomaly ? {
                                borderLeft: "2px solid #c084fc",
                                paddingLeft: 10,
                              } : {}),
                            }}
                          >
                            {row.campaign}
                          </td>
                          <td style={{ padding: "9px 12px", fontFamily: "var(--font-figtree)", fontSize: 13, color: "#323338" }}>
                            {row.platform}
                          </td>
                          <td style={{ padding: "9px 12px", fontFamily: "var(--font-figtree)", fontSize: 13, color: "#323338" }}>
                            {row.impressions}
                          </td>
                          <td style={{ padding: "9px 12px", fontFamily: "var(--font-figtree)", fontSize: 13, color: "#323338" }}>
                            {row.clicks}
                          </td>
                          <td
                            style={{
                              padding: "9px 12px",
                              fontFamily: "var(--font-figtree)",
                              fontSize: 13,
                              fontWeight: 600,
                              color: row.anomaly ? "#d83a52" : "#00c875",
                            }}
                          >
                            {row.ctr}
                            {row.anomaly && (
                              <SparkIcon size={11} className="inline ml-1" />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div
                    style={{
                      padding: "8px 12px",
                      fontFamily: "var(--font-figtree)",
                      fontSize: 11,
                      color: "#676879",
                      textAlign: "right",
                      borderTop: "1px solid #ecedf5",
                    }}
                  >
                    Read-only snapshot · Captured Nov 25, 14:32
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ── 3. AI Summary ────────────────────────────────────────── */}
          <section style={{ marginBottom: 24, paddingLeft: 4 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <SparkIcon size={13} />
              <p
                style={{
                  fontFamily: "var(--font-figtree)",
                  fontSize: 14,
                  lineHeight: "20px",
                  color: "#676879",
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                CTR collapsed 60% on three DSPs simultaneously on Nov 24, while DV360 held steady — consistent with a shared configuration change rather than audience exhaustion.{" "}
                <span
                  style={{ color: "#8486c4", textDecoration: "underline", cursor: "pointer", fontStyle: "normal" }}
                >
                  Based on rows 2–4
                </span>
              </p>
            </div>
          </section>

          {/* ── 4. AI Insight Cards ───────────────────────────────────── */}
          <section style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {AI_INSIGHTS.map((insight) => {
                const isVerified = verifiedIds.has(insight.id);
                const isVerifying = verifyingId === insight.id;

                return (
                  <div
                    key={insight.id}
                    style={{
                      background: "#ffffff",
                      border: `1px solid ${isVerified ? "#00c875" : "#c3c6d4"}`,
                      borderLeft: isVerified
                        ? "2px solid #00c875"
                        : "2px solid transparent",
                      borderImage: isVerified
                        ? "none"
                        : "linear-gradient(135deg, #c084fc, #818cf8) 1",
                      borderRadius: 8,
                      overflow: "hidden",
                      transition: "border-color 300ms ease-in-out",
                    }}
                  >
                    {/* Card header */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 16px",
                        background: "#faf8ff",
                        borderBottom: "1px solid #ecedf5",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {isVerified ? <CheckIcon size={14} /> : <SparkIcon size={13} />}
                        <span
                          style={{
                            fontFamily: "var(--font-figtree)",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#323338",
                          }}
                        >
                          {insight.title}
                        </span>
                      </div>
                      {!isVerified && !isVerifying && (
                        <button
                          onClick={() => handleVerifyClick(insight.id)}
                          style={{
                            fontFamily: "var(--font-figtree)",
                            fontSize: 12,
                            color: "#676879",
                            background: "none",
                            border: "1px solid #c3c6d4",
                            borderRadius: 6,
                            padding: "3px 10px",
                            cursor: "pointer",
                          }}
                        >
                          Verify
                        </button>
                      )}
                      {isVerified && (
                        <span
                          style={{
                            fontFamily: "var(--font-figtree)",
                            fontSize: 11,
                            color: "#00c875",
                          }}
                        >
                          Verified by you, Nov 25, 14:47
                        </span>
                      )}
                    </div>

                    {/* Body */}
                    <div style={{ padding: "12px 16px" }}>
                      <p
                        style={{
                          fontFamily: "var(--font-figtree)",
                          fontSize: 14,
                          lineHeight: "20px",
                          color: "#323338",
                          margin: 0,
                        }}
                      >
                        {insight.body}
                      </p>
                    </div>

                    {/* Verify popover */}
                    {isVerifying && (
                      <div
                        style={{
                          borderTop: "1px solid #ecedf5",
                          padding: "12px 16px",
                          background: "#f6f7fb",
                        }}
                      >
                        <p
                          style={{
                            fontFamily: "var(--font-figtree)",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#323338",
                            marginBottom: 8,
                          }}
                        >
                          What did you verify this against?
                        </p>
                        <input
                          type="text"
                          value={verifyNote}
                          onChange={(e) => setVerifyNote(e.target.value)}
                          placeholder="Optional note — e.g. checked against DSP dashboards"
                          style={{
                            width: "100%",
                            padding: "8px 12px",
                            fontFamily: "var(--font-figtree)",
                            fontSize: 13,
                            color: "#323338",
                            border: "1px solid #c3c6d4",
                            borderRadius: 6,
                            outline: "none",
                            background: "#ffffff",
                            marginBottom: 10,
                            boxSizing: "border-box",
                          }}
                        />
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <button
                            onClick={handleConfirmVerify}
                            style={{
                              padding: "7px 16px",
                              background: "#0073ea",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: 6,
                              fontFamily: "var(--font-figtree)",
                              fontSize: 13,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Confirm verification
                          </button>
                          <button
                            onClick={() => setVerifyingId(null)}
                            style={{
                              padding: "7px 12px",
                              background: "none",
                              color: "#676879",
                              border: "none",
                              fontFamily: "var(--font-figtree)",
                              fontSize: 13,
                              cursor: "pointer",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── 5. Investigation Charts ───────────────────────────────── */}
          <section style={{ marginBottom: 24 }}>
            {/* Chart 1: CTR by Platform (bar) */}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #c3c6d4",
                borderLeft: "2px solid transparent",
                borderImage: "linear-gradient(135deg, #c084fc, #818cf8) 1",
                borderRadius: 8,
                overflow: "hidden",
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderBottom: "1px solid #ecedf5",
                  background: "#faf8ff",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <SparkIcon size={12} />
                  <span
                    style={{
                      fontFamily: "var(--font-figtree)",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#323338",
                    }}
                  >
                    CTR by Platform — Nov 25
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-figtree)",
                    fontSize: 11,
                    color: "#8486c4",
                  }}
                >
                  AI-suggested view
                </span>
              </div>
              <div style={{ padding: "16px 20px" }}>
                <MiniBarChart />
              </div>
            </div>

            {/* Chart 2: Time series */}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #c3c6d4",
                borderLeft: "2px solid transparent",
                borderImage: "linear-gradient(135deg, #c084fc, #818cf8) 1",
                borderRadius: 8,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderBottom: "1px solid #ecedf5",
                  background: "#faf8ff",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <SparkIcon size={12} />
                  <span
                    style={{
                      fontFamily: "var(--font-figtree)",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#323338",
                    }}
                  >
                    CTR Trend — DV360 vs. TTD (14 days)
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-figtree)",
                    fontSize: 11,
                    color: "#8486c4",
                  }}
                >
                  AI-suggested view
                </span>
              </div>
              <div style={{ padding: "16px 20px" }}>
                <TimeSeriesChart />
              </div>
            </div>
          </section>

          {/* ── 6. Thread Items ───────────────────────────────────────── */}
          {threadItems.map((item, idx) => (
            <section key={idx} style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontFamily: "var(--font-figtree)",
                  fontSize: 11,
                  fontStyle: "italic",
                  color: "#676879",
                  marginBottom: 10,
                }}
              >
                In response to: &ldquo;{item}&rdquo;
              </div>
              <div
                className="section-enter"
                style={{
                  background: "#ffffff",
                  border: "1px solid #c3c6d4",
                  borderLeft: "2px solid transparent",
                  borderImage: "linear-gradient(135deg, #c084fc, #818cf8) 1",
                  borderRadius: 8,
                  padding: "12px 16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <SparkIcon size={13} />
                  <span style={{ fontFamily: "var(--font-figtree)", fontSize: 13, fontWeight: 600, color: "#323338" }}>
                    AI response
                  </span>
                </div>
                <p style={{ fontFamily: "var(--font-figtree)", fontSize: 14, lineHeight: "20px", color: "#323338", margin: 0 }}>
                  Breaking down by &ldquo;{item}&rdquo; — data loaded. This is a placeholder response demonstrating the steering thread mechanic.
                </p>
              </div>
            </section>
          ))}

          {/* ── 7. Action Layer ───────────────────────────────────────── */}
          <section style={{ marginBottom: 24 }}>
            {/* Quick-action chips */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSteer(chip)}
                  style={{
                    fontFamily: "var(--font-figtree)",
                    fontSize: 13,
                    color: "#323338",
                    background: "#ecedf5",
                    border: "1px solid #c3c6d4",
                    borderRadius: 6,
                    padding: "5px 12px",
                    cursor: "pointer",
                    transition: "background 100ms ease",
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Email Draft Panel */}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #c3c6d4",
                borderLeft: emailEdited ? "2px solid #c3c6d4" : "1px solid transparent",
                borderImage: emailEdited ? "none" : "linear-gradient(135deg, #c084fc, #818cf8) 1",
                borderRadius: 8,
                overflow: "hidden",
              }}
            >
              {/* Panel header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderBottom: "1px solid #ecedf5",
                  background: "#f6f7fb",
                  cursor: "pointer",
                }}
                onClick={() => setEmailExpanded((v) => !v)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {!emailEdited && <SparkIcon size={12} />}
                  <span style={{ fontFamily: "var(--font-figtree)", fontSize: 13, fontWeight: 600, color: "#323338" }}>
                    Draft ready: Campaign Performance Alert — Nike
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {!emailExpanded && (
                    <button
                      style={{
                        fontFamily: "var(--font-figtree)",
                        fontSize: 12,
                        color: "#676879",
                        background: "none",
                        border: "1px solid #c3c6d4",
                        borderRadius: 6,
                        padding: "3px 10px",
                        cursor: "pointer",
                      }}
                    >
                      Open
                    </button>
                  )}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    style={{ transform: emailExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 200ms ease" }}
                  >
                    <path d="M3 5l4 4 4-4" stroke="#676879" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {/* Expanded email compose */}
              {emailExpanded && (
                <div style={{ padding: "16px" }}>
                  {/* To field */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, paddingBottom: 8, borderBottom: "1px solid #ecedf5" }}>
                    <span style={{ fontFamily: "var(--font-figtree)", fontSize: 12, color: "#676879", width: 48, flexShrink: 0 }}>To</span>
                    <input
                      type="text"
                      defaultValue="jordan.kim@nike.com"
                      style={{
                        flex: 1,
                        fontFamily: "var(--font-figtree)",
                        fontSize: 13,
                        color: "#323338",
                        border: "none",
                        outline: "none",
                        background: "none",
                      }}
                    />
                  </div>
                  {/* Subject field */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, paddingBottom: 8, borderBottom: "1px solid #ecedf5" }}>
                    <span style={{ fontFamily: "var(--font-figtree)", fontSize: 12, color: "#676879", width: 48, flexShrink: 0 }}>Subject</span>
                    <input
                      type="text"
                      defaultValue="Campaign Performance Alert — Nike Q4 Retargeting CTR Drop"
                      style={{
                        flex: 1,
                        fontFamily: "var(--font-figtree)",
                        fontSize: 13,
                        color: "#323338",
                        border: "none",
                        outline: "none",
                        background: "none",
                      }}
                    />
                  </div>
                  {/* Body */}
                  <textarea
                    value={emailBody}
                    rows={8}
                    onChange={(e) => {
                      setEmailEdited(true);
                      setEmailBody(e.target.value);
                    }}
                    style={{
                      width: "100%",
                      fontFamily: "var(--font-figtree)",
                      fontSize: 13,
                      lineHeight: "20px",
                      color: "#323338",
                      border: "none",
                      outline: "none",
                      resize: "none",
                      background: "none",
                      boxSizing: "border-box",
                    }}
                  />
                  {/* Verification summary + CTA */}
                  <div style={{ borderTop: "1px solid #ecedf5", paddingTop: 12, marginTop: 4 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-figtree)",
                        fontSize: 12,
                        color: verifiedCount > 0 ? "#676879" : "#8486c4",
                        marginBottom: 10,
                      }}
                    >
                      {verifiedCount} of {AI_INSIGHTS.length} findings verified
                    </div>
                    <button
                      disabled={!canOpenEmail}
                      style={{
                        padding: "8px 20px",
                        background: canOpenEmail ? "#0073ea" : "#c3c6d4",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: 6,
                        fontFamily: "var(--font-figtree)",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: canOpenEmail ? "pointer" : "not-allowed",
                      }}
                    >
                      Open in email
                    </button>
                    {!canOpenEmail && (
                      <span
                        style={{
                          fontFamily: "var(--font-figtree)",
                          fontSize: 12,
                          color: "#8486c4",
                          marginLeft: 12,
                        }}
                      >
                        Verify at least one finding before drafting.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>

      {/* ── 8. Steering Input (sticky bottom) ────────────────────────── */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#faf8ff",
          borderTop: "1px solid #c3c6d4",
          padding: "12px 24px 16px",
        }}
      >
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div
            style={{
              position: "relative",
              background: "#ffffff",
              border: "1px solid #c3c6d4",
              borderRadius: 8,
            }}
          >
            <input
              type="text"
              value={steeringInput}
              onChange={(e) => setSteeringInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSteer(steeringInput); }}
              placeholder="Dig deeper... e.g., 'show me by creative' or 'compare last 14 days'"
              style={{
                width: "100%",
                padding: "10px 48px 10px 16px",
                fontFamily: "var(--font-figtree)",
                fontSize: 14,
                fontStyle: "italic",
                color: "#323338",
                border: "none",
                borderRadius: 8,
                outline: "none",
                background: "none",
                boxSizing: "border-box",
              }}
            />
            <button
              onClick={() => handleSteer(steeringInput)}
              disabled={!steeringInput.trim()}
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                width: 32,
                height: 32,
                background: steeringInput.trim() ? "#0073ea" : "#ecedf5",
                border: "none",
                borderRadius: 6,
                cursor: steeringInput.trim() ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 150ms ease",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M13 1L1 5.5l5 1.5 1.5 5L13 1Z" stroke={steeringInput.trim() ? "#fff" : "#c3c6d4"} strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
