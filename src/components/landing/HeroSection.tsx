import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  GanttChartSquare,
  KanbanSquare,
  Play,
  RotateCcw,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  DemoTask,
  HEALTH_META,
  HERO_AI_PROMPTS,
  HeroAiPrompt,
  INITIAL_DEMO_TASKS,
  TaskColumn,
} from "./landingData";
import { LZ_EASE, LZ_SPRING } from "./motionConfig";

type HeroView = "board" | "timeline" | "calendar";

const COLUMN_ORDER: TaskColumn[] = ["todo", "in_progress", "done"];
const COLUMN_LABEL: Record<TaskColumn, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

const NEXT_COLUMN: Record<TaskColumn, TaskColumn> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

const PRIORITY_STYLE: Record<DemoTask["priority"], string> = {
  Urgent: "text-rose-700 bg-rose-50",
  High: "text-amber-700 bg-amber-50",
  Medium: "text-indigo-700 bg-indigo-50",
  Low: "text-slate-600 bg-slate-100",
};

const VIEW_TABS: { id: HeroView; label: string; icon: typeof KanbanSquare }[] = [
  { id: "board", label: "Board", icon: KanbanSquare },
  { id: "timeline", label: "Timeline", icon: GanttChartSquare },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
];

export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);
  const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_DEMO_TASKS);
  const [view, setView] = useState<HeroView>("board");
  const [highlighted, setHighlighted] = useState(false);

  // Planz AI panel state inside hero workspace
  const [activePrompt, setActivePrompt] = useState<HeroAiPrompt | null>(null);
  const [streamedText, setStreamedText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [lastActionNotice, setLastActionNotice] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [8, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Simulated streaming effect for hero AI panel
  useEffect(() => {
    if (!activePrompt) return;
    if (prefersReduced) {
      setStreamedText(activePrompt.response);
      setStreaming(false);
      return;
    }
    setStreamedText("");
    setStreaming(true);
    let idx = 0;
    const text = activePrompt.response;
    const timer = window.setInterval(() => {
      idx += 4;
      if (idx >= text.length) {
        setStreamedText(text);
        setStreaming(false);
        window.clearInterval(timer);
      } else {
        setStreamedText(text.slice(0, idx));
      }
    }, 18);
    return () => window.clearInterval(timer);
  }, [activePrompt, prefersReduced]);

  const cycleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextCol = NEXT_COLUMN[t.column];
        return {
          ...t,
          column: nextCol,
          health: nextCol === "done" ? "on_track" : t.health,
        };
      }),
    );
  };

  const applyAiProposal = (prompt: HeroAiPrompt) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== prompt.effect.taskId) return t;
        if (prompt.effect.type === "unblock") {
          return { ...t, health: "on_track", priority: "High" };
        }
        if (prompt.effect.type === "start") {
          return { ...t, column: "in_progress", health: "on_track" };
        }
        if (prompt.effect.type === "shift_due") {
          return {
            ...t,
            dueLabel: prompt.effect.newDue,
            dayOfMonth: prompt.effect.newDay,
            startWeek: prompt.effect.newStart,
            health: "on_track",
          };
        }
        return t;
      }),
    );
    setAppliedIds((prev) => (prev.includes(prompt.id) ? prev : [...prev, prompt.id]));
    setDismissedIds((prev) => prev.filter((id) => id !== prompt.id));
    setLastActionNotice(prompt.appliedSummary);
    window.setTimeout(() => setLastActionNotice(null), 3200);
  };

  const resetDemo = () => {
    setTasks(INITIAL_DEMO_TASKS);
    setActivePrompt(null);
    setStreamedText("");
    setAppliedIds([]);
    setDismissedIds([]);
    setLastActionNotice(null);
  };

  const handleTryDemo = () => {
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlighted(true);
    window.setTimeout(() => setHighlighted(false), 1800);
  };

  const doneCount = useMemo(() => tasks.filter((t) => t.column === "done").length, [tasks]);
  const progressPct = Math.round((doneCount / tasks.length) * 100);
  const blockedCount = useMemo(() => tasks.filter((t) => t.health === "blocked").length, [tasks]);

  const calendarDays = useMemo(() => Array.from({ length: 21 }, (_, i) => i + 8), []);

  const enable3D = isDesktop && !prefersReduced;

  return (
    <section className="lz-hero-grid relative border-b border-[#E8E8F0] px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:pt-16">
      <div className="mx-auto max-w-6xl">
        {/* Copy */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: LZ_EASE }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#5B50F6]/20 bg-white/90 px-3.5 py-1.5 text-[12px] font-medium text-[#4A3FE3] shadow-[0_2px_10px_rgba(91,80,246,0.08)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5B50F6] opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5B50F6]" />
            </span>
            Human-in-the-loop AI Project Management
          </span>

          <h1 className="lz-display mt-6 text-balance text-[38px] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F111A] sm:text-[54px] lg:text-[62px]">
            Plan smarter. Ship with{" "}
            <span className="bg-gradient-to-r from-[#5B50F6] via-[#6C5DF8] to-[#8A4CF7] bg-clip-text text-transparent">
              calm precision.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-[1.65] text-[#525866] sm:text-[17.5px]">
            Planz unites boards, timelines, calendars, and an AI project partner grounded in your
            actual records—proposing the next move while keeping every approval in your hands.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth?mode=signup"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#5B50F6] px-6 text-[14.5px] font-semibold text-white shadow-[0_6px_20px_rgba(91,80,246,0.3)] transition-all hover:-translate-y-0.5 hover:bg-[#4A3FE3] hover:shadow-[0_10px_28px_rgba(91,80,246,0.38)]"
            >
              Start for free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleTryDemo}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#D4D4E4] bg-white px-6 text-[14.5px] font-semibold text-[#0F111A] shadow-[0_1px_3px_rgba(15,17,26,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#5B50F6]/40 hover:bg-[#FAFAFF]"
            >
              <Play className="h-3.5 w-3.5 fill-[#5B50F6] text-[#5B50F6]" />
              Try live demo
            </button>
          </div>

          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12.5px] text-[#7B8194]">
            <span className="lz-mono">100 welcome credits</span>
            <span aria-hidden="true">·</span>
            <span className="lz-mono">5 free daily credits</span>
            <span aria-hidden="true">·</span>
            <span>No credit card required</span>
          </p>
        </motion.div>

        {/* Interactive Workspace Preview */}
        <div
          ref={stageRef}
          className="mt-12 sm:mt-14"
          style={enable3D ? { perspective: "1200px" } : undefined}
        >
          <motion.div
            style={
              enable3D
                ? { rotateX, scale, transformOrigin: "50% 0%" }
                : undefined
            }
            className={`relative overflow-hidden rounded-2xl border bg-white shadow-[0_24px_70px_rgba(15,17,26,0.10)] transition-shadow duration-500 ${
              highlighted
                ? "border-[#5B50F6] ring-4 ring-[#5B50F6]/20 shadow-[0_24px_80px_rgba(91,80,246,0.22)]"
                : "border-[#E8E8F0]"
            }`}
          >
            {/* Top window bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E8F0] bg-[#FAFAFC] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E2EC]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E2EC]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E2EC]" />
                </div>
                <div className="hidden h-4 w-px bg-[#E8E8F0] sm:block" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0F111A]">
                      Q3 Mobile App Launch
                    </span>
                    <span
                      className={`lz-mono inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                        blockedCount > 0
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          blockedCount > 0 ? "bg-rose-500" : "bg-emerald-500"
                        }`}
                      />
                      {blockedCount > 0 ? `${blockedCount} blocked` : "On track"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Moving-tab view switcher */}
              <div className="flex items-center gap-2">
                <div
                  role="tablist"
                  aria-label="Workspace view"
                  className="inline-flex items-center rounded-lg border border-[#E8E8F0] bg-white p-0.5"
                >
                  {VIEW_TABS.map((tab) => {
                    const active = view === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setView(tab.id)}
                        className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors sm:px-3 ${
                          active ? "text-[#0F111A]" : "text-[#525866] hover:text-[#0F111A]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="heroViewTab"
                            transition={LZ_SPRING}
                            className="absolute inset-0 rounded-md bg-[#F1F0FF] ring-1 ring-inset ring-[#5B50F6]/20"
                          />
                        )}
                        <Icon
                          className={`relative z-10 h-3.5 w-3.5 ${
                            active ? "text-[#5B50F6]" : "text-[#7B8194]"
                          }`}
                        />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={resetDemo}
                  title="Reset interactive demo"
                  aria-label="Reset interactive demo"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8E8F0] bg-white text-[#525866] transition-colors hover:border-[#5B50F6]/30 hover:text-[#0F111A]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Subtle interactive metric bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E8F0] bg-white px-4 py-2 text-[12px] text-[#525866] sm:px-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5B50F6]" />
                  Progress:{" "}
                  <strong className="lz-mono font-semibold text-[#0F111A]">{progressPct}%</strong>
                  <span className="lz-mono text-[#7B8194]">
                    ({doneCount}/{tasks.length} done)
                  </span>
                </span>
                <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-[#EFEFF6] sm:block">
                  <motion.div
                    className="h-full origin-left rounded-full bg-[#5B50F6]"
                    animate={{ scaleX: progressPct / 100 }}
                    transition={LZ_SPRING}
                  />
                </div>
              </div>
              <span className="text-[11.5px] text-[#7B8194]">
                Click any task to cycle status · Try a prompt on the right
              </span>
            </div>

            {/* Workspace body */}
            <div className="grid lg:grid-cols-[1fr_308px]">
              {/* Main view canvas */}
              <div className="min-w-0 bg-[#FAFAFC] p-3.5 sm:p-5">
                <AnimatePresence mode="wait">
                  {view === "board" && (
                    <motion.div
                      key="board"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: LZ_EASE }}
                      className="grid gap-3 md:grid-cols-3"
                    >
                      {COLUMN_ORDER.map((col) => {
                        const colTasks = tasks.filter((t) => t.column === col);
                        return (
                          <div
                            key={col}
                            className="flex min-w-0 flex-col rounded-xl border border-[#E8E8F0] bg-[#F4F4F8]/70 p-2.5"
                          >
                            <div className="mb-2.5 flex items-center justify-between px-1">
                              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#0F111A]">
                                {col === "done" ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                ) : col === "in_progress" ? (
                                  <Clock3 className="h-3.5 w-3.5 text-[#5B50F6]" />
                                ) : (
                                  <Circle className="h-3.5 w-3.5 text-[#9AA0B2]" />
                                )}
                                {COLUMN_LABEL[col]}
                              </span>
                              <span className="lz-mono rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#525866] ring-1 ring-inset ring-[#E8E8F0]">
                                {colTasks.length}
                              </span>
                            </div>

                            <div className="flex flex-col gap-2">
                              {colTasks.map((task) => {
                                const h = HEALTH_META[task.health];
                                return (
                                  <motion.button
                                    key={task.id}
                                    layout
                                    type="button"
                                    onClick={() => cycleTask(task.id)}
                                    whileTap={{ scale: 0.98 }}
                                    className="group flex w-full flex-col gap-2 rounded-lg border border-[#E8E8F0] bg-white p-3 text-left shadow-[0_1px_2px_rgba(15,17,26,0.03)] transition-all hover:border-[#5B50F6]/45 hover:shadow-[0_6px_16px_rgba(91,80,246,0.08)]"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="lz-mono text-[11px] font-medium text-[#7B8194]">
                                        {task.id}
                                      </span>
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${h.className}`}
                                      >
                                        <span className={`h-1.5 w-1.5 rounded-full ${h.dot}`} />
                                        {h.label}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-[13px] font-medium leading-snug ${
                                        task.column === "done"
                                          ? "text-[#7B8194] line-through"
                                          : "text-[#0F111A]"
                                      }`}
                                    >
                                      {task.title}
                                    </p>
                                    <div className="flex items-center justify-between pt-0.5">
                                      <div className="flex items-center gap-1.5">
                                        <span
                                          className={`grid h-5 w-5 place-items-center rounded-full text-[9.5px] font-semibold text-white ${task.avatarColor}`}
                                          title={task.assignee}
                                        >
                                          {task.initials}
                                        </span>
                                        <span
                                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${PRIORITY_STYLE[task.priority]}`}
                                        >
                                          {task.priority}
                                        </span>
                                      </div>
                                      <span className="lz-mono text-[10.5px] text-[#7B8194] group-hover:text-[#5B50F6]">
                                        {task.dueLabel}
                                      </span>
                                    </div>
                                  </motion.button>
                                );
                              })}
                              {colTasks.length === 0 && (
                                <p className="rounded-lg border border-dashed border-[#DCDCE8] px-3 py-6 text-center text-[12px] text-[#7B8194]">
                                  No tasks here
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  )}

                  {view === "timeline" && (
                    <motion.div
                      key="timeline"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: LZ_EASE }}
                      className="overflow-x-auto rounded-xl border border-[#E8E8F0] bg-white p-3.5"
                    >
                      <div className="min-w-[500px]">
                        <div className="mb-3 grid grid-cols-[175px_1fr] items-center border-b border-[#EFEFF6] pb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#7B8194]">
                            Task / Milestone
                          </span>
                          <div className="lz-mono grid grid-cols-5 text-center text-[11px] text-[#7B8194]">
                            <span>Wk 1</span>
                            <span>Wk 2</span>
                            <span>Wk 3</span>
                            <span>Wk 4</span>
                            <span>Launch</span>
                          </div>
                        </div>
                        <div className="space-y-2.5">
                          {tasks.map((task) => {
                            const h = HEALTH_META[task.health];
                            const leftPct = Math.min(72, (task.startWeek / 5) * 100);
                            const widthPct = Math.max(16, (task.durationWeeks / 5) * 100);
                            return (
                              <button
                                key={task.id}
                                type="button"
                                onClick={() => cycleTask(task.id)}
                                className="grid w-full grid-cols-[175px_1fr] items-center gap-2 rounded-lg px-1 py-1.5 text-left transition-colors hover:bg-[#FAFAFC]"
                              >
                                <div className="min-w-0 pr-2">
                                  <p className="truncate text-[12.5px] font-medium text-[#0F111A]">
                                    {task.title}
                                  </p>
                                  <p className="lz-mono text-[10.5px] text-[#7B8194]">
                                    {task.id} · {COLUMN_LABEL[task.column]}
                                  </p>
                                </div>
                                <div className="relative h-7 rounded-md bg-[#F4F4F9]">
                                  <motion.div
                                    layout
                                    transition={LZ_SPRING}
                                    style={{
                                      left: `${leftPct}%`,
                                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                                    }}
                                    className={`absolute top-1 flex h-5 items-center justify-between overflow-hidden rounded px-2 text-[10px] font-semibold text-white shadow-sm ${
                                      task.column === "done" ? "bg-emerald-500 opacity-75" : h.bar
                                    }`}
                                  >
                                    <span className="truncate">{task.initials}</span>
                                    <span className="lz-mono hidden text-[9.5px] sm:inline">
                                      {task.dueLabel}
                                    </span>
                                  </motion.div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {view === "calendar" && (
                    <motion.div
                      key="calendar"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: LZ_EASE }}
                      className="rounded-xl border border-[#E8E8F0] bg-white p-3.5"
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#0F111A]">July 2026</span>
                        <span className="lz-mono text-[11px] text-[#7B8194]">
                          Local date-only schedule
                        </span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] font-medium text-[#7B8194]">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                          <div key={d} className="py-1">
                            {d}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((day) => {
                          const dayTasks = tasks.filter((t) => t.dayOfMonth === day);
                          const isMilestone = day === 12 || day === 20;
                          return (
                            <div
                              key={day}
                              className={`min-h-[62px] rounded-lg border p-1.5 sm:min-h-[70px] ${
                                isMilestone
                                  ? "border-[#5B50F6]/30 bg-[#F7F6FF]"
                                  : "border-[#EFEFF6] bg-[#FAFAFC]/70"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`lz-mono text-[10.5px] font-medium ${
                                    isMilestone ? "text-[#5B50F6]" : "text-[#525866]"
                                  }`}
                                >
                                  {day}
                                </span>
                                {isMilestone && (
                                  <span
                                    className="h-1.5 w-1.5 rotate-45 bg-[#5B50F6]"
                                    title="Milestone"
                                  />
                                )}
                              </div>
                              <div className="mt-1 space-y-1">
                                {dayTasks.map((t) => (
                                  <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => cycleTask(t.id)}
                                    title={`${t.id}: ${t.title}`}
                                    className={`block w-full truncate rounded px-1 py-0.5 text-left text-[9.5px] font-medium text-white ${
                                      t.column === "done"
                                        ? "bg-emerald-500/80"
                                        : HEALTH_META[t.health].bar
                                    }`}
                                  >
                                    {t.id.replace("PLZ-", "#")}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right-hand Planz AI Panel */}
              <aside className="flex flex-col justify-between border-t border-[#E8E8F0] bg-white p-4 lg:border-l lg:border-t-0">
                <div>
                  <div className="flex items-center justify-between border-b border-[#EFEFF6] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#F1F0FF] text-[#5B50F6]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-[#0F111A]">Planz AI</p>
                        <p className="text-[11px] text-[#7B8194]">Review before applying</p>
                      </div>
                    </div>
                    <span className="lz-mono rounded-full border border-[#E8E8F0] bg-[#FAFAFC] px-2 py-0.5 text-[10px] font-medium text-[#525866]">
                      Sample
                    </span>
                  </div>

                  <p className="mt-3 text-[11.5px] font-medium text-[#7B8194]">
                    Suggested prompts
                  </p>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {HERO_AI_PROMPTS.map((prompt) => {
                      const isSelected = activePrompt?.id === prompt.id;
                      const isApplied = appliedIds.includes(prompt.id);
                      return (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => setActivePrompt(prompt)}
                          className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-[12.5px] font-medium transition-all ${
                            isSelected
                              ? "border-[#5B50F6] bg-[#F5F4FF] text-[#4A3FE3]"
                              : "border-[#E8E8F0] bg-[#FAFAFC] text-[#0F111A] hover:border-[#5B50F6]/40 hover:bg-white"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Wand2 className="h-3.5 w-3.5 shrink-0 text-[#5B50F6]" />
                            {prompt.label}
                          </span>
                          {isApplied && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Streamed AI proposal response */}
                  <div className="mt-3.5 min-h-[138px] rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] p-3">
                    <AnimatePresence mode="wait">
                      {!activePrompt ? (
                        <motion.div
                          key="idle"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex h-full min-h-[114px] flex-col items-center justify-center text-center"
                        >
                          <Sparkles className="h-4 w-4 text-[#5B50F6]/70" />
                          <p className="mt-2 text-[12px] font-medium text-[#0F111A]">
                            Click a prompt above
                          </p>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[#7B8194]">
                            Watch Planz AI draft a proposal and update the live preview after you
                            approve.
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={activePrompt.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#5B50F6]">
                              Recommendation
                            </span>
                            <span className="lz-mono text-[10px] text-[#7B8194]">
                              {activePrompt.creditCost}
                            </span>
                          </div>
                          <p className="text-[12px] leading-relaxed text-[#0F111A]">
                            {streamedText}
                            {streaming && (
                              <span className="ml-0.5 inline-block h-3 w-1 animate-pulse bg-[#5B50F6] align-middle" />
                            )}
                          </p>
                          {!streaming && (
                            <>
                              <p className="lz-mono rounded bg-white px-2 py-1 text-[10px] text-[#525866] ring-1 ring-inset ring-[#E8E8F0]">
                                {activePrompt.evidence}
                              </p>
                              {appliedIds.includes(activePrompt.id) ? (
                                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11.5px] font-medium text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Applied: {activePrompt.appliedSummary}
                                </div>
                              ) : dismissedIds.includes(activePrompt.id) ? (
                                <div className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11.5px] text-[#525866]">
                                  Dismissed — no task changed
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => applyAiProposal(activePrompt)}
                                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#5B50F6] px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#4A3FE3]"
                                  >
                                    <Check className="h-3 w-3" />
                                    {activePrompt.actionLabel}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDismissedIds((prev) => [...prev, activePrompt.id])
                                    }
                                    aria-label="Dismiss recommendation"
                                    className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-lg border border-[#E8E8F0] bg-white text-[#525866] hover:text-[#0F111A]"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <AnimatePresence>
                  {lastActionNotice && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-center text-[11px] font-medium text-white"
                    >
                      {lastActionNotice}
                    </motion.p>
                  )}
                </AnimatePresence>
              </aside>
            </div>
          </motion.div>

          <p className="mt-4 text-center text-[12px] text-[#7B8194]">
            Interactive product illustration · Sample project data resets anytime
          </p>
        </div>
      </div>
    </section>
  );
}
