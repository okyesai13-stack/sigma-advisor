import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, ShieldCheck, Sparkles, X, XCircle } from "lucide-react";
import { AI_SANDBOX_SCENARIOS, AiSandboxScenario } from "./landingData";
import { LZ_EASE, LZ_VIEWPORT, lzReveal } from "./motionConfig";

export function AiSandboxSection() {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(AI_SANDBOX_SCENARIOS[0].id);
  const [streamedSummary, setStreamedSummary] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, "approved" | "dismissed">>({});

  const active: AiSandboxScenario =
    AI_SANDBOX_SCENARIOS.find((s) => s.id === selectedId) ?? AI_SANDBOX_SCENARIOS[0];

  useEffect(() => {
    if (prefersReduced) {
      setStreamedSummary(active.summary);
      setStreaming(false);
      return;
    }
    setStreamedSummary("");
    setStreaming(true);
    let i = 0;
    const text = active.summary;
    const timer = window.setInterval(() => {
      i += 5;
      if (i >= text.length) {
        setStreamedSummary(text);
        setStreaming(false);
        window.clearInterval(timer);
      } else {
        setStreamedSummary(text.slice(0, i));
      }
    }, 16);
    return () => window.clearInterval(timer);
  }, [active, prefersReduced]);

  const decision = decisions[active.id];

  return (
    <section
      id="ai"
      className="lz-dark-spotlight relative scroll-mt-20 border-y border-white/10 px-4 py-20 text-white sm:px-6 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-start gap-12 lg:grid-cols-[0.95fr_1.15fr] lg:gap-14">
          {/* Left copy + prompt chips */}
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
          >
            <span className="lz-mono inline-flex items-center gap-2 rounded-full border border-[#5B50F6]/35 bg-[#5B50F6]/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#C4BFFF]">
              <Sparkles className="h-3.5 w-3.5" />
              Planz AI Sandbox
            </span>
            <h2 className="lz-display mt-5 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-[42px]">
              Intelligence that explains itself—then waits for you.
            </h2>
            <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-[#A3AABF]">
              Try any prompt below to preview how Planz AI analyzes project evidence, estimates
              credit cost, and proposes scoped changes before anything touches your workspace.
            </p>

            {/* 5 Interactive Prompt Chips */}
            <div className="mt-7 flex flex-wrap gap-2">
              {AI_SANDBOX_SCENARIOS.map((scenario) => {
                const isActive = scenario.id === selectedId;
                const d = decisions[scenario.id];
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setSelectedId(scenario.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                      isActive
                        ? "border-[#7A71FF] bg-[#5B50F6] text-white shadow-[0_0_24px_rgba(91,80,246,0.45)]"
                        : "border-white/10 bg-white/[0.04] text-[#D7DCF0] hover:border-white/25 hover:bg-white/[0.08]"
                    }`}
                  >
                    <span>{scenario.chip}</span>
                    {d === "approved" && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    )}
                    {d === "dismissed" && (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-[#9EA6C2]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/auth?mode=signup&returnTo=/ai-assistant"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-[14px] font-semibold text-[#0B0D14] transition-all hover:-translate-y-0.5 hover:bg-[#ECECFE]"
              >
                Open Planz AI in your workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#8E96B0]">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Zero silent mutations
              </span>
            </div>
          </motion.div>

          {/* Right structured AI response card */}
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
            className="rounded-2xl border border-white/10 bg-[#121521]/95 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur sm:p-6"
          >
            {/* Card header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#5B50F6]/20 text-[#9F98FF] ring-1 ring-inset ring-[#5B50F6]/40">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-white">Planz AI</p>
                  <p className="lz-mono text-[11px] text-[#8E96B0]">{active.tag}</p>
                </div>
              </div>
              <span className="lz-mono rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-[#C4BFFF]">
                Est. {active.creditCost}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: LZ_EASE }}
                className="mt-5 space-y-5"
              >
                <div>
                  <p className="lz-mono text-[11px] text-[#7D85A2]">Prompt</p>
                  <p className="mt-1 text-[14px] font-medium text-[#E5E8F5]">“{active.chip}”</p>
                </div>

                <div>
                  <h3 className="lz-display text-[20px] font-semibold leading-snug text-white">
                    {active.headline}
                  </h3>
                  <p className="mt-2 min-h-[48px] text-[14px] leading-relaxed text-[#A3AABF]">
                    {streamedSummary}
                    {streaming && (
                      <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#7A71FF] align-middle" />
                    )}
                  </p>
                </div>

                {/* Evidence bullets */}
                <div className="rounded-xl border border-white/[0.07] bg-black/25 p-4">
                  <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#8E96B0]">
                    Measured evidence
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {active.evidence.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-[13px] text-[#D7DCF0]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7A71FF]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Proposed actions */}
                <div>
                  <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#8E96B0]">
                    Proposed actions
                  </p>
                  <div className="mt-2 space-y-2">
                    {active.actions.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="text-[#EFF1FA]">{act.label}</span>
                        <span className="lz-mono shrink-0 rounded bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-[#A3AABF]">
                          {act.scope}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review controls */}
                <div className="border-t border-white/[0.08] pt-4">
                  {decision === "approved" ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-[13px] text-emerald-200">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        {active.approvedText}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDecisions((prev) => {
                            const next = { ...prev };
                            delete next[active.id];
                            return next;
                          })
                        }
                        className="text-[12px] font-semibold text-emerald-300 underline-offset-4 hover:underline"
                      >
                        Reset
                      </button>
                    </div>
                  ) : decision === "dismissed" ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[13px] text-[#A3AABF]">
                      <span className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 shrink-0 text-[#8E96B0]" />
                        {active.dismissedText}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDecisions((prev) => {
                            const next = { ...prev };
                            delete next[active.id];
                            return next;
                          })
                        }
                        className="text-[12px] font-semibold text-white underline-offset-4 hover:underline"
                      >
                        Reopen
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDecisions((prev) => ({ ...prev, [active.id]: "approved" }))
                        }
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#5B50F6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#4A3FE3]"
                      >
                        <Check className="h-4 w-4" />
                        Approve proposal
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDecisions((prev) => ({ ...prev, [active.id]: "dismissed" }))
                        }
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 text-[13.5px] font-medium text-[#D7DCF0] transition-colors hover:bg-white/[0.09]"
                      >
                        <X className="h-4 w-4" />
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        <p className="mt-8 text-center text-[12px] text-[#7D85A2]">
          Sandbox illustration · Simulated responses demonstrate Planz’s review-before-action workflow
        </p>
      </div>
    </section>
  );
}
