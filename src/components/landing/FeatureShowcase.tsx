import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  GanttChartSquare,
  KanbanSquare,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LZ_EASE, LZ_SPRING, LZ_VIEWPORT, lzReveal } from "./motionConfig";

type TabId = "boards" | "timeline" | "calendar" | "ai" | "reports";

const AUTO_ADVANCE_MS = 5000;

const TABS: {
  id: TabId;
  label: string;
  icon: typeof KanbanSquare;
  title: string;
  desc: string;
  highlights: string[];
}[] = [
  {
    id: "boards",
    label: "Project Boards",
    icon: KanbanSquare,
    title: "Fast, version-checked Kanban boards",
    desc: "Group tasks cleanly by status, filter by health signal, and move work forward with optimistic updates backed by activity history.",
    highlights: ["Semantic On Track / At Risk / Blocked pills", "Version-checked persistence", "Zero lost drags"],
  },
  {
    id: "timeline",
    label: "Timeline & Gantt",
    icon: GanttChartSquare,
    title: "See milestones and dependencies clearly",
    desc: "Plan phased deliveries with Finish-to-Start dependency validation, local date-only scheduling, and explicit conflict warnings.",
    highlights: ["Automatic cycle detection", "Never silently reschedules successors", "Milestone roll-up progress"],
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarDays,
    title: "Every deadline in local date-only precision",
    desc: "Inspect upcoming sprint deliverables across projects without timezone drift, clicking any date to review linked tasks and milestones.",
    highlights: ["Local date-only arithmetic", "Milestone markers at a glance", "Quick daily workload view"],
  },
  {
    id: "ai",
    label: "Planz AI",
    icon: Sparkles,
    title: "Evidence-backed proposals you control",
    desc: "Planz AI reads authorized project context, surfaces measured facts instead of invented metrics, and waits for your sign-off before acting.",
    highlights: ["Scoped change proposals", "Approval receipts recorded", "No hidden background edits"],
  },
  {
    id: "reports",
    label: "Reports & Analytics",
    icon: BarChart3,
    title: "Honest progress metrics and crisp exports",
    desc: "Track completion trends from true trigger-owned timestamps and export formula-safe CSV spreadsheets or clean local PDF briefings.",
    highlights: ["Completed-task-only progress", "True UTC activity cohorts", "One-click CSV & PDF exports"],
  },
];

function BoardsPreview() {
  const [filter, setFilter] = useState<"all" | "on_track" | "at_risk">("all");
  const [doneSet, setDoneSet] = useState<string[]>(["PLZ-201"]);
  const items = [
    { id: "PLZ-201", title: "API rate-limit telemetry", status: "on_track" as const, tag: "Backend" },
    { id: "PLZ-204", title: "iOS deep-link QA", status: "at_risk" as const, tag: "Mobile" },
    { id: "PLZ-207", title: "Pricing FAQ copy review", status: "on_track" as const, tag: "Docs" },
    { id: "PLZ-209", title: "Crash report alerting", status: "at_risk" as const, tag: "Infra" },
  ].filter((i) => filter === "all" || i.status === filter);

  const toggle = (id: string) =>
    setDoneSet((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[#0F111A]">Sprint 14 Board</span>
        <div className="inline-flex rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] p-0.5 text-[11px]">
          {(
            [
              ["all", "All"],
              ["on_track", "On Track"],
              ["at_risk", "At Risk"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                filter === id ? "bg-white text-[#0F111A] shadow-sm" : "text-[#525866]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const isDone = doneSet.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className="flex flex-col gap-2 rounded-xl border border-[#E8E8F0] bg-white p-3.5 text-left transition-all hover:border-[#5B50F6]/45 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="lz-mono text-[11px] text-[#7B8194]">{item.id}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                    isDone
                      ? "bg-emerald-50 text-emerald-700"
                      : item.status === "at_risk"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {isDone ? "Done" : item.status === "at_risk" ? "At Risk" : "On Track"}
                </span>
              </div>
              <p
                className={`text-[13px] font-medium ${
                  isDone ? "text-[#7B8194] line-through" : "text-[#0F111A]"
                }`}
              >
                {item.title}
              </p>
              <div className="flex items-center justify-between text-[11px] text-[#7B8194]">
                <span>{item.tag}</span>
                <span className="text-[#5B50F6]">{isDone ? "Reopen" : "Mark done"}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TimelinePreview() {
  const [zoom, setZoom] = useState<"weeks" | "sprints">("weeks");
  const rows = [
    { name: "Discovery Brief", start: 4, width: 26, color: "bg-emerald-500", gate: "Gate 1" },
    { name: "Auth & Sync Build", start: 24, width: 42, color: "bg-[#5B50F6]", gate: "Beta" },
    { name: "QA & Device Sign-off", start: 58, width: 24, color: "bg-amber-500", gate: "RC1" },
    { name: "Public Launch Rollout", start: 78, width: 18, color: "bg-slate-800", gate: "Ship" },
  ];

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-semibold text-[#0F111A]">
          Finish-to-Start Dependency Chain
        </span>
        <div className="inline-flex rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] p-0.5 text-[11px]">
          {(["weeks", "sprints"] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              className={`rounded-md px-2.5 py-1 font-medium capitalize ${
                zoom === z ? "bg-white text-[#0F111A] shadow-sm" : "text-[#525866]"
              }`}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#E8E8F0] bg-white p-4">
        <div className="lz-mono mb-3 grid grid-cols-4 text-[10.5px] text-[#7B8194]">
          {(zoom === "weeks" ? ["Week 1", "Week 2", "Week 3", "Week 4"] : ["S-11", "S-12", "S-13", "S-14"]).map(
            (l) => (
              <span key={l}>{l}</span>
            ),
          )}
        </div>
        <div className="space-y-3.5">
          {rows.map((r, i) => (
            <div key={r.name} className="space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#0F111A]">{r.name}</span>
                <span className="lz-mono text-[10.5px] text-[#7B8194]">{r.gate}</span>
              </div>
              <div className="relative h-6 rounded-md bg-[#F4F4F9]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, delay: i * 0.06, ease: LZ_EASE }}
                  style={{ left: `${r.start}%`, width: `${r.width}%`, transformOrigin: "left" }}
                  className={`absolute top-1 h-4 rounded ${r.color} shadow-sm`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CalendarPreview() {
  const [selectedDay, setSelectedDay] = useState(17);
  const events: Record<number, { title: string; kind: string; color: string }[]> = {
    12: [{ title: "Alpha Gate Milestone", kind: "Milestone", color: "text-[#5B50F6] bg-[#F1F0FF]" }],
    14: [{ title: "PLZ-104 Biometric QA", kind: "Blocked", color: "text-rose-700 bg-rose-50" }],
    17: [
      { title: "PLZ-108 Offline sync cutoff", kind: "At Risk", color: "text-amber-700 bg-amber-50" },
      { title: "Design copy review", kind: "On Track", color: "text-emerald-700 bg-emerald-50" },
    ],
    20: [{ title: "Beta Freeze", kind: "Milestone", color: "text-[#5B50F6] bg-[#F1F0FF]" }],
    24: [{ title: "Release candidate cut", kind: "On Track", color: "text-emerald-700 bg-emerald-50" }],
  };

  return (
    <div className="grid gap-3 sm:grid-cols-[1.2fr_0.9fr]">
      <div className="rounded-xl border border-[#E8E8F0] bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between text-[12px] font-semibold text-[#0F111A]">
          <span>July 2026</span>
          <span className="lz-mono text-[10.5px] font-normal text-[#7B8194]">Pick a date</span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 14 }, (_, i) => i + 11).map((d) => {
            const has = !!events[d];
            const active = selectedDay === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`lz-mono flex h-10 flex-col items-center justify-center rounded-lg border text-[12px] font-medium transition-all ${
                  active
                    ? "border-[#5B50F6] bg-[#5B50F6] text-white shadow-sm"
                    : has
                    ? "border-[#DCDCEB] bg-[#F8F7FF] text-[#0F111A] hover:border-[#5B50F6]/50"
                    : "border-transparent bg-[#FAFAFC] text-[#7B8194] hover:bg-[#F1F1F7]"
                }`}
              >
                {d}
                {has && (
                  <span
                    className={`mt-0.5 h-1 w-1 rounded-full ${
                      active ? "bg-white" : "bg-[#5B50F6]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-[#E8E8F0] bg-white p-3.5">
        <p className="lz-mono text-[11px] font-medium text-[#7B8194]">July {selectedDay}, 2026</p>
        <div className="mt-2.5 space-y-2">
          {(events[selectedDay] ?? []).map((e) => (
            <div key={e.title} className="rounded-lg border border-[#EFEFF6] bg-[#FAFAFC] p-2.5">
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${e.color}`}>
                {e.kind}
              </span>
              <p className="mt-1.5 text-[12.5px] font-medium text-[#0F111A]">{e.title}</p>
            </div>
          ))}
          {!events[selectedDay] && (
            <p className="py-5 text-center text-[12px] text-[#7B8194]">
              No deadlines scheduled on this date.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function AiPreview() {
  const [approved, setApproved] = useState(false);
  return (
    <div className="rounded-xl border border-[#E8E8F0] bg-white p-4">
      <div className="flex items-center justify-between gap-2 border-b border-[#EFEFF6] pb-3">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#F1F0FF] text-[#5B50F6]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-[#0F111A]">Scoped Proposal #24</p>
            <p className="text-[11px] text-[#7B8194]">Grounded in Q3 Launch records</p>
          </div>
        </div>
        <span className="lz-mono rounded-full bg-[#F5F4FF] px-2 py-0.5 text-[10.5px] font-medium text-[#4A3FE3]">
          1 credit
        </span>
      </div>

      <div className="mt-3 space-y-2 text-[12.5px]">
        <div className="flex items-center justify-between rounded-lg border border-rose-200/70 bg-rose-50/70 px-3 py-2 text-rose-800">
          <span>Before: PLZ-104 unassigned blocker</span>
          <span className="lz-mono text-[10.5px]">Jul 14</span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-emerald-200/80 bg-emerald-50/80 px-3 py-2 text-emerald-800">
          <span>After: Escalated to Maya + 2d note</span>
          <span className="lz-mono text-[10.5px]">Jul 16</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-[11.5px] text-[#7B8194]">
          {approved ? "Execution receipt logged" : "Awaiting human approval"}
        </span>
        <button
          type="button"
          onClick={() => setApproved((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors ${
            approved
              ? "bg-emerald-600 text-white"
              : "bg-[#5B50F6] text-white hover:bg-[#4A3FE3]"
          }`}
        >
          {approved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
          {approved ? "Approved · Undo" : "Approve change"}
        </button>
      </div>
    </div>
  );
}

function ReportsPreview() {
  const [exported, setExported] = useState<string | null>(null);
  const bars = [
    { label: "W1", val: 38 },
    { label: "W2", val: 54 },
    { label: "W3", val: 72 },
    { label: "W4", val: 68 },
    { label: "W5", val: 86 },
  ];

  const triggerExport = (fmt: string) => {
    setExported(`${fmt} preview ready`);
    window.setTimeout(() => setExported(null), 2200);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: "Completed", value: "68%", sub: "19 of 28 tasks" },
          { label: "On schedule", value: "84%", sub: "Local dates" },
          { label: "Milestones", value: "2/3", sub: "1 active gate" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-[#E8E8F0] bg-white p-3">
            <p className="text-[11px] text-[#7B8194]">{k.label}</p>
            <p className="lz-display mt-1 text-[22px] font-bold text-[#0F111A]">{k.value}</p>
            <p className="lz-mono text-[10px] text-[#7B8194]">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E8E8F0] bg-white p-4">
        <div className="flex items-end justify-between gap-2">
          <div className="flex h-24 flex-1 items-end gap-2.5">
            {bars.map((b, i) => (
              <div key={b.label} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-16 w-full items-end rounded-md bg-[#F4F4FA] p-0.5">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.45, delay: i * 0.06, ease: LZ_EASE }}
                    style={{ height: `${b.val}%`, transformOrigin: "bottom" }}
                    className="w-full rounded bg-gradient-to-t from-[#5B50F6] to-[#877DFF]"
                  />
                </div>
                <span className="lz-mono text-[10px] text-[#7B8194]">{b.label}</span>
              </div>
            ))}
          </div>

          <div className="flex shrink-0 flex-col gap-1.5">
            <button
              type="button"
              onClick={() => triggerExport("CSV")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] px-2.5 py-1.5 text-[11px] font-medium text-[#0F111A] hover:border-[#5B50F6]/40"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => triggerExport("PDF")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] px-2.5 py-1.5 text-[11px] font-medium text-[#0F111A] hover:border-[#5B50F6]/40"
            >
              <FileText className="h-3.5 w-3.5 text-[#5B50F6]" />
              PDF
            </button>
          </div>
        </div>
        {exported && (
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
            <Download className="h-3 w-3" />
            {exported} (sample data)
          </p>
        )}
      </div>
    </div>
  );
}

export function FeatureShowcase() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const isPaused = hovered || userPaused || !!prefersReduced;

  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TABS.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [isPaused]);

  const active = TABS[activeIndex];

  const handleSelectTab = (idx: number) => {
    setActiveIndex(idx);
    setUserPaused(true);
  };

  return (
    <section id="product" className="scroll-mt-24 px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          variants={lzReveal}
          initial="hidden"
          whileInView="visible"
          viewport={LZ_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
            Unified workspace
          </p>
          <h2 className="lz-display mt-3 text-[30px] font-bold leading-[1.12] text-[#0F111A] sm:text-[40px]">
            One workspace. Five synchronized views.
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-[#525866]">
            Move from high-level milestones to daily execution without copying updates between
            disconnected tools.
          </p>
        </motion.div>

        {/* Moving Tabs Bar */}
        <div
          className="mt-10"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="flex items-center justify-center gap-2">
            <div
              role="tablist"
              aria-label="Product features"
              className="flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-[#E8E8F0] bg-white p-1.5 shadow-[0_4px_20px_rgba(15,17,26,0.04)]"
            >
              {TABS.map((tab, idx) => {
                const isActive = idx === activeIndex;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => handleSelectTab(idx)}
                    className={`relative shrink-0 overflow-hidden rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors sm:px-4 ${
                      isActive ? "text-[#0F111A]" : "text-[#525866] hover:text-[#0F111A]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="featureActiveTab"
                        transition={LZ_SPRING}
                        className="absolute inset-0 rounded-xl bg-[#F2F1FF] ring-1 ring-inset ring-[#5B50F6]/20"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                      <Icon
                        className={`h-4 w-4 ${isActive ? "text-[#5B50F6]" : "text-[#7B8194]"}`}
                      />
                      {tab.label}
                    </span>

                    {/* 5-second progress bar under active tab */}
                    {isActive && (
                      <span className="absolute bottom-0.5 left-3 right-3 z-10 h-[2px] overflow-hidden rounded-full bg-[#5B50F6]/15">
                        {!isPaused ? (
                          <motion.span
                            key={`prog-${activeIndex}-${isPaused}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: "linear" }}
                            className="block h-full w-full origin-left bg-[#5B50F6]"
                          />
                        ) : (
                          <span className="block h-full w-full origin-left scale-x-100 bg-[#5B50F6]/45" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subtle playback toggle */}
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              className="lz-mono inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] text-[#7B8194] transition-colors hover:bg-white hover:text-[#0F111A]"
            >
              {userPaused ? (
                <>
                  <Play className="h-3 w-3 text-[#5B50F6]" />
                  Paused · Resume tour
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" />
                  {hovered ? "Paused on hover" : "Auto-advancing every 5s"}
                </>
              )}
            </button>
          </div>

          {/* Showcase Container */}
          <div className="mt-5 overflow-hidden rounded-3xl border border-[#E8E8F0] bg-white p-5 shadow-[0_18px_50px_rgba(15,17,26,0.06)] sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: LZ_EASE }}
                className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr]"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F1FF] text-[#5B50F6]">
                    <active.icon className="h-5 w-5" />
                  </span>
                  <h3 className="lz-display mt-5 text-[24px] font-bold leading-snug text-[#0F111A] sm:text-[28px]">
                    {active.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#525866]">{active.desc}</p>
                  <ul className="mt-6 space-y-2.5">
                    {active.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2.5 text-[13.5px] font-medium text-[#0F111A]"
                      >
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                          <Check className="h-3 w-3" />
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#E8E8F0] bg-[#FAFAFC] p-4 sm:p-5">
                  {active.id === "boards" && <BoardsPreview />}
                  {active.id === "timeline" && <TimelinePreview />}
                  {active.id === "calendar" && <CalendarPreview />}
                  {active.id === "ai" && <AiPreview />}
                  {active.id === "reports" && <ReportsPreview />}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="mt-3 text-center text-[12px] text-[#7B8194]">
            Interactive showcase · Illustrative sample workspace data
          </p>
        </div>
      </div>
    </section>
  );
}
