import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { WORKFLOW_STEPS } from "./landingData";
import { LZ_VIEWPORT, lzReveal } from "./motionConfig";

export function WorkflowRail() {
  const prefersReduced = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 75%", "end 55%"],
  });

  const progressScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(
      WORKFLOW_STEPS.length - 1,
      Math.max(0, Math.floor(latest * WORKFLOW_STEPS.length)),
    );
    setActiveStep(idx);
  });

  return (
    <section
      id="workflow"
      ref={railRef}
      className="scroll-mt-24 border-b border-[#E8E8F0] bg-white px-4 py-20 sm:px-6 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-16">
          {/* Sticky left intro */}
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
            className="lg:sticky lg:top-28"
          >
            <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
              From idea to delivery
            </p>
            <h2 className="lz-display mt-3 text-[30px] font-bold leading-[1.12] text-[#0F111A] sm:text-[40px]">
              A calm, connected 6-step rhythm.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-[#525866]">
              Every project moves along one shared rail—so strategy, schedules, daily tasks, and
              AI risk checks stay permanently aligned.
            </p>

            {/* Progress summary pill */}
            <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] px-4 py-2.5">
              <span className="lz-mono text-[12px] font-semibold text-[#5B50F6]">
                {WORKFLOW_STEPS[activeStep].num} / 06
              </span>
              <span className="h-3.5 w-px bg-[#E8E8F0]" />
              <span className="text-[13px] font-medium text-[#0F111A]">
                {WORKFLOW_STEPS[activeStep].title} — {WORKFLOW_STEPS[activeStep].tag}
              </span>
            </div>
          </motion.div>

          {/* Connected scroll-linked vertical timeline rail */}
          <div className="relative pl-10 sm:pl-12">
            {/* Base hairline track */}
            <div
              className="absolute bottom-4 left-[15px] top-4 w-[2px] rounded-full bg-[#ECECF4] sm:left-[19px]"
              aria-hidden="true"
            />
            {/* Animated gradient fill line */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? { scaleY: 1, transformOrigin: "top" }
                  : { scaleY: progressScale, transformOrigin: "top" }
              }
              className="absolute bottom-4 left-[15px] top-4 w-[2px] rounded-full bg-gradient-to-b from-[#5B50F6] via-[#7A71FF] to-[#10B981] sm:left-[19px]"
            />

            <ol className="space-y-4 sm:space-y-5">
              {WORKFLOW_STEPS.map((step, i) => {
                const isReached = prefersReduced || i <= activeStep;
                const isCurrent = !prefersReduced && i === activeStep;
                return (
                  <motion.li
                    key={step.num}
                    variants={lzReveal}
                    initial="hidden"
                    whileInView="visible"
                    viewport={LZ_VIEWPORT}
                    className="relative"
                  >
                    {/* Rail node dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[33px] top-6 grid h-4 w-4 place-items-center rounded-full border-2 transition-all duration-300 sm:-left-[37px] ${
                        isCurrent
                          ? "scale-125 border-[#5B50F6] bg-white shadow-[0_0_0_4px_rgba(91,80,246,0.16)]"
                          : isReached
                          ? "border-[#5B50F6] bg-[#5B50F6]"
                          : "border-[#D4D4E4] bg-white"
                      }`}
                    >
                      {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-[#5B50F6]" />}
                    </span>

                    <div
                      className={`rounded-2xl border p-5 transition-all duration-300 sm:p-6 ${
                        isCurrent
                          ? "border-[#5B50F6]/45 bg-[#FAFAFF] shadow-[0_12px_32px_rgba(91,80,246,0.08)]"
                          : "border-[#E8E8F0] bg-[#FAFAFC]/60 hover:border-[#D4D4E4] hover:bg-white"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            className={`lz-mono text-[12px] font-semibold ${
                              isReached ? "text-[#5B50F6]" : "text-[#7B8194]"
                            }`}
                          >
                            {step.num}
                          </span>
                          <h3 className="lz-display text-[19px] font-bold text-[#0F111A]">
                            {step.title}
                          </h3>
                        </div>
                        <span className="lz-mono rounded-full border border-[#E8E8F0] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#525866]">
                          {step.tag}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#525866]">
                        {step.desc}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
