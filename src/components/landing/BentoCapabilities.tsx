import { MouseEvent, ReactNode, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Check,
  FileSpreadsheet,
  FileText,
  KanbanSquare,
  Layers,
  Milestone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { LZ_EASE, LZ_VIEWPORT, lzReveal } from "./motionConfig";

function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      variants={lzReveal}
      initial="hidden"
      whileInView="visible"
      viewport={LZ_VIEWPORT}
      onMouseMove={handleMove}
      className={`lz-bento-card flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8E8F0] bg-white p-6 shadow-[0_2px_10px_rgba(15,17,26,0.03)] transition-shadow duration-300 hover:shadow-[0_14px_40px_rgba(91,80,246,0.09)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function BentoCapabilities() {
  const [approvalOn, setApprovalOn] = useState(true);

  return (
    <section className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          variants={lzReveal}
          initial="hidden"
          whileInView="visible"
          viewport={LZ_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
            Built for teams &amp; startups
          </p>
          <h2 className="lz-display mt-3 text-[30px] font-bold leading-[1.12] text-[#0F111A] sm:text-[40px]">
            Depth without the clutter.
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-[#525866]">
            Every capability shares one permissioned data model—so planning, risk analysis, and
            executive reporting never drift out of sync.
          </p>
        </motion.div>

        {/* Asymmetric 6-card Bento grid */}
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {/* 1. Roadmaps (wide: 4 cols) */}
          <SpotlightCard className="lg:col-span-4">
            <div>
              <div className="flex items-center gap-2.5 text-[#5B50F6]">
                <Milestone className="h-5 w-5" />
                <span className="lz-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                  Roadmaps
                </span>
              </div>
              <h3 className="lz-display mt-3 text-[21px] font-bold text-[#0F111A]">
                Living roadmaps linked to real milestones
              </h3>
              <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-[#525866]">
                Dedicated roadmap rows never get overwritten by board edits, while calculated
                milestone progress updates automatically as linked tasks finish.
              </p>
            </div>

            <div className="mt-6 space-y-2.5 rounded-xl border border-[#EFEFF6] bg-[#FAFAFC] p-4">
              {[
                { label: "Phase 1 · Discovery & Spec", left: "0%", width: "36%", cls: "bg-emerald-500" },
                { label: "Phase 2 · Core Execution", left: "26%", width: "44%", cls: "bg-[#5B50F6]" },
                { label: "Phase 3 · Launch & Telemetry", left: "60%", width: "40%", cls: "bg-indigo-400" },
              ].map((bar, idx) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-[11.5px] font-medium text-[#525866]">
                    <span>{bar.label}</span>
                    <span className="lz-mono text-[10.5px] text-[#7B8194]">Q{idx + 2}</span>
                  </div>
                  <div className="relative h-2.5 overflow-hidden rounded-full bg-[#EAEAF3]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={LZ_VIEWPORT}
                      transition={{ duration: 0.55, delay: idx * 0.1, ease: LZ_EASE }}
                      style={{ left: bar.left, width: bar.width, transformOrigin: "left" }}
                      className={`absolute top-0 h-full rounded-full ${bar.cls}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* 2. AI Risk Detection (2 cols) */}
          <SpotlightCard className="lg:col-span-2">
            <div>
              <div className="flex items-center gap-2.5 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
                <span className="lz-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                  AI Risk Detection
                </span>
              </div>
              <h3 className="lz-display mt-3 text-[20px] font-bold text-[#0F111A]">
                Catch slippage early
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
                Spots blocked dependency chains and date conflicts before launch week.
              </p>
            </div>

            <div className="mt-6 space-y-2">
              {[
                { label: "PLZ-104 Blocked", badge: "High", cls: "bg-rose-50 text-rose-700 border-rose-200/80" },
                { label: "PLZ-108 Zero buffer", badge: "At Risk", cls: "bg-amber-50 text-amber-700 border-amber-200/80" },
                { label: "Alpha Gate locked", badge: "On Track", cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80" },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-lg border border-[#EFEFF6] bg-[#FAFAFC] px-3 py-2 text-[12px]"
                >
                  <span className="font-medium text-[#0F111A]">{row.label}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${row.cls}`}>
                    {row.badge}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* 3. Team Workload (2 cols) */}
          <SpotlightCard className="lg:col-span-2">
            <div>
              <div className="flex items-center gap-2.5 text-[#5B50F6]">
                <Users className="h-5 w-5" />
                <span className="lz-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                  Team Workload
                </span>
              </div>
              <h3 className="lz-display mt-3 text-[20px] font-bold text-[#0F111A]">
                Balance every sprint
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
                See real open-task distribution—unknown capacity stays blank, never guessed.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              {[
                { name: "Maya C.", pct: 84, color: "bg-amber-500", tasks: "4 open" },
                { name: "Liam O.", pct: 62, color: "bg-[#5B50F6]", tasks: "3 open" },
                { name: "Priya N.", pct: 32, color: "bg-emerald-500", tasks: "1 open" },
              ].map((m, i) => (
                <div key={m.name} className="space-y-1">
                  <div className="flex justify-between text-[11.5px]">
                    <span className="font-medium text-[#0F111A]">{m.name}</span>
                    <span className="lz-mono text-[#7B8194]">{m.tasks}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EFEFF6]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={LZ_VIEWPORT}
                      transition={{ duration: 0.5, delay: i * 0.08, ease: LZ_EASE }}
                      style={{ width: `${m.pct}%`, transformOrigin: "left" }}
                      className={`h-full rounded-full ${m.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* 4. Reports & Exports (wide: 4 cols) */}
          <SpotlightCard className="lg:col-span-4">
            <div className="grid items-center gap-6 sm:grid-cols-[1.25fr_0.75fr]">
              <div>
                <div className="flex items-center gap-2.5 text-[#5B50F6]">
                  <BarChart3 className="h-5 w-5" />
                  <span className="lz-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                    Reports &amp; Exports
                  </span>
                </div>
                <h3 className="lz-display mt-3 text-[21px] font-bold text-[#0F111A]">
                  Audit-ready metrics, exported locally
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
                  Powered by authorized aggregate queries, formula-safe CSV exports, and local PDF
                  generation without exposing privileged credentials.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] px-3 py-1.5 text-[12px] font-medium text-[#0F111A]">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                    Formula-safe CSV
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] px-3 py-1.5 text-[12px] font-medium text-[#0F111A]">
                    <FileText className="h-3.5 w-3.5 text-[#5B50F6]" />
                    Local PDF Brief
                  </span>
                </div>
              </div>

              {/* Animated SVG progress ring */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#EFEFF6] bg-[#FAFAFC] p-5">
                <div className="relative h-28 w-28">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#E8E8F4"
                      strokeWidth="9"
                    />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#5B50F6"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={251.2}
                      initial={{ strokeDashoffset: 251.2 }}
                      whileInView={{ strokeDashoffset: 251.2 * 0.24 }}
                      viewport={LZ_VIEWPORT}
                      transition={{ duration: 0.9, ease: LZ_EASE }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="lz-display text-[22px] font-bold text-[#0F111A]">76%</span>
                    <span className="lz-mono text-[10px] text-[#7B8194]">Done</span>
                  </div>
                </div>
                <span className="mt-2 text-[11px] text-[#7B8194]">Illustrative sprint rate</span>
              </div>
            </div>
          </SpotlightCard>

          {/* 5. Human-in-the-Loop Approvals (3 cols) */}
          <SpotlightCard className="lg:col-span-3">
            <div>
              <div className="flex items-center gap-2.5 text-emerald-600">
                <ShieldCheck className="h-5 w-5" />
                <span className="lz-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                  Human-in-the-Loop
                </span>
              </div>
              <h3 className="lz-display mt-3 text-[20px] font-bold text-[#0F111A]">
                Review gates on every AI action
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
                Every proposed edit saves an immutable scope and execution receipt once approved.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] p-3.5">
              <div>
                <p className="text-[12.5px] font-semibold text-[#0F111A]">
                  Require approval before edits
                </p>
                <p className="text-[11px] text-[#7B8194]">
                  {approvalOn ? "Safe mode active (recommended)" : "Previewing bypass warning"}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={approvalOn}
                onClick={() => setApprovalOn((v) => !v)}
                className={`relative h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors ${
                  approvalOn ? "bg-[#5B50F6]" : "bg-[#D4D4E4]"
                }`}
              >
                <motion.span
                  layout
                  className={`flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm ${
                    approvalOn ? "ml-auto" : "mr-auto"
                  }`}
                >
                  {approvalOn && <Check className="h-3.5 w-3.5 text-[#5B50F6]" />}
                </motion.span>
              </button>
            </div>
          </SpotlightCard>

          {/* 6. Connected Workspace (3 cols) */}
          <SpotlightCard className="lg:col-span-3">
            <div>
              <div className="flex items-center gap-2.5 text-[#5B50F6]">
                <Layers className="h-5 w-5" />
                <span className="lz-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                  Connected Workspace
                </span>
              </div>
              <h3 className="lz-display mt-3 text-[20px] font-bold text-[#0F111A]">
                Everything linked, nothing duplicated
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
                Boards, calendars, milestones, files, and Planz AI stay in sync across your team.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFEFF6] bg-[#FAFAFC] p-3.5">
              {[
                { icon: KanbanSquare, label: "Boards" },
                { icon: Milestone, label: "Timeline" },
                { icon: CalendarDays, label: "Calendar" },
                { icon: Sparkles, label: "Planz AI" },
              ].map((node, idx) => (
                <div key={node.label} className="flex items-center gap-1.5">
                  <div className="flex flex-col items-center gap-1 rounded-lg border border-[#E8E8F0] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(15,17,26,0.03)]">
                    <node.icon className="h-4 w-4 text-[#5B50F6]" />
                    <span className="text-[10.5px] font-medium text-[#0F111A]">{node.label}</span>
                  </div>
                  {idx < 3 && (
                    <span
                      className="hidden h-px w-3 bg-[#C8C8E6] sm:inline-block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
