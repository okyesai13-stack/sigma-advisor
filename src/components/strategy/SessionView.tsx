import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Loader2,
  AlertTriangle,
  RotateCcw,
  FileText,
  Circle,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LZ_EASE } from "@/components/landing/motionConfig";

export type AgentStatus = "pending" | "running" | "completed" | "error";
export interface SessionAgent {
  id: string;
  num: string;
  icon: LucideIcon;
  name: string;
  desc: string;
}

export default function SessionView({
  agents,
  status,
  businessName,
  allDone,
  retry,
  openFindings,
  openReport,
}: {
  agents: SessionAgent[];
  status: Record<string, AgentStatus>;
  businessName?: string;
  allDone: boolean;
  retry: (id: string) => void;
  openFindings: (id: string) => void;
  openReport: () => void;
}) {
  const completed = agents.filter((a) => status[a.id] === "completed").length;
  const running = agents.filter((a) => status[a.id] === "running").length;
  const failed = agents.filter((a) => status[a.id] === "error").length;
  const pending = agents.filter((a) => status[a.id] === "pending").length;
  const pct = Math.round((completed / agents.length) * 100);
  const state = running
    ? "Working"
    : failed || (allDone && completed < agents.length)
    ? "Needs attention"
    : completed === agents.length
    ? "Completed"
    : "Preparing";

  return (
    <main className="planz-landing mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="max-w-3xl">
          <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
            Strategy session · Step 02 of 02
          </p>
          <h1 className="lz-display mt-3 text-[30px] font-bold leading-[1.1] text-[#0F111A] md:text-[38px]">
            {state === "Completed"
              ? "Your strategy team has filed its findings."
              : state === "Working"
              ? "Your AI strategy team is at work."
              : state === "Needs attention"
              ? "Your strategy session needs attention."
              : "Preparing your strategy team."}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#525866]">
            {agents.length} specialized agents analyze{" "}
            {businessName ? (
              <strong className="font-semibold text-[#0F111A]">{businessName}</strong>
            ) : (
              "your business"
            )}{" "}
            from distinct perspectives and compile one dossier.
          </p>
        </div>
        <span
          role="status"
          className={`lz-mono inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold ${
            state === "Completed"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : state === "Needs attention"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-[#5B50F6]/25 bg-[#F2F1FF] text-[#4A3FE3]"
          }`}
        >
          {running ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : state === "Completed" ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Circle className="h-3 w-3" />
          )}
          {state}
        </span>
      </div>

      {/* Session KPI Card */}
      <section
        aria-label="Session overview"
        className="my-8 rounded-2xl border border-[#E8E8F0] bg-white p-6 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
      >
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {[
            ["Completed", completed, "text-emerald-600"],
            ["Active", running, "text-[#5B50F6]"],
            ["Pending", pending, "text-[#525866]"],
            ["Need attention", failed, failed > 0 ? "text-rose-600" : "text-[#7B8194]"],
          ].map(([label, value, color]) => (
            <div key={label as string}>
              <p className="lz-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#7B8194]">
                {label}
              </p>
              <p className={`lz-display mt-1.5 text-[28px] font-bold ${color}`}>
                {value}
                {label === "Completed" && (
                  <span className="lz-mono ml-1.5 text-[13px] font-normal text-[#7B8194]">
                    / {agents.length}
                  </span>
                )}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-4">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFEFF6]">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#5B50F6] to-emerald-500"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: pct / 100 }}
              transition={{ duration: 0.45, ease: LZ_EASE }}
            />
          </div>
          <progress aria-label="Agent completion" value={completed} max={agents.length} className="sr-only" />
          <span className="lz-mono shrink-0 text-[12px] font-semibold text-[#0F111A]">{pct}%</span>
        </div>
      </section>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#0F111A]">
          <Sparkles className="h-4 w-4 text-[#5B50F6]" />
          Your strategy team
        </h2>
        <span className="lz-mono text-[11.5px] text-[#7B8194]">
          {agents.length} specialist perspectives
        </span>
      </div>

      <div className="grid gap-3">
        {agents.map((a) => {
          const s = status[a.id];
          return (
            <article
              key={a.id}
              className={`grid grid-cols-[auto_1fr] items-center gap-4 rounded-2xl border bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)] transition-all md:grid-cols-[auto_1fr_auto] ${
                s === "running"
                  ? "border-[#5B50F6]/50 bg-[#FAFAFF] shadow-[0_8px_24px_rgba(91,80,246,0.09)]"
                  : s === "completed"
                  ? "border-[#E8E8F0]"
                  : s === "error"
                  ? "border-rose-200"
                  : "border-[#E8E8F0]"
              }`}
            >
              <div
                className={`grid h-11 w-11 place-items-center rounded-xl ${
                  s === "completed"
                    ? "bg-emerald-50 text-emerald-600"
                    : s === "error"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-[#F2F1FF] text-[#5B50F6]"
                }`}
              >
                <a.icon className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="lz-mono text-[11.5px] font-semibold text-[#7B8194]">{a.num}</span>
                  <h3 className="lz-display text-[16.5px] font-bold text-[#0F111A]">{a.name}</h3>
                </div>
                <p className="mt-1 text-[13.5px] text-[#525866]">{a.desc}</p>
                <p className="mt-1.5 text-[12px] text-[#7B8194]">
                  {s === "running"
                    ? "Analyzing your brief…"
                    : s === "completed"
                    ? "Findings saved to your strategy dossier."
                    : s === "error"
                    ? "Analysis could not finish. Review the notification or retry."
                    : "Waiting to start."}
                </p>
              </div>

              <div className="col-span-2 flex items-center justify-between gap-3 md:col-span-1 md:justify-end">
                <span
                  className={`lz-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${
                    s === "completed"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : s === "error"
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : s === "running"
                      ? "border-[#5B50F6]/25 bg-[#F2F1FF] text-[#4A3FE3]"
                      : "border-[#E8E8F0] bg-[#FAFAFC] text-[#7B8194]"
                  }`}
                >
                  {s === "completed" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : s === "running" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : s === "error" ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3 w-3" />
                  )}
                  {s === "completed" ? "FILED" : s === "running" ? "WORKING" : s === "error" ? "FAILED" : "QUEUED"}
                </span>

                {s === "completed" && (
                  <button
                    type="button"
                    onClick={() => openFindings(a.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E8E8F0] bg-white px-3 text-[12px] font-semibold text-[#0F111A] hover:border-[#5B50F6]/40 hover:text-[#5B50F6]"
                  >
                    View findings <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {s === "error" && (
                  <button
                    type="button"
                    onClick={() => retry(a.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-[12px] font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Retry
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {completed > 0 && (
        <section className="lz-dark-spotlight mt-8 flex flex-col justify-between gap-5 rounded-2xl border border-white/10 p-7 text-white shadow-[0_20px_50px_rgba(11,13,20,0.16)] sm:flex-row sm:items-center">
          <div>
            <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8B2FF]">
              {completed === agents.length ? "Session complete" : "Available findings"}
            </p>
            <h2 className="lz-display mt-2 flex items-center gap-2.5 text-[24px] font-bold text-white">
              <FileText className="h-5 w-5 text-[#A7A0FF]" />
              Your Strategy Report
            </h2>
            <p className="mt-1.5 text-[14px] text-[#A3AABF]">
              {completed} of {agents.length} specialist findings are ready in your dossier.
            </p>
          </div>
          <button
            type="button"
            onClick={openReport}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5B50F6] px-5 text-[14px] font-semibold text-white shadow-[0_6px_20px_rgba(91,80,246,0.4)] hover:bg-[#4A3FE3]"
          >
            View full report <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      )}
    </main>
  );
}
