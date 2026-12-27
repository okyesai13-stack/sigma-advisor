import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Sparkles, Ticket } from "lucide-react";
import { FAQ_ITEMS } from "./landingData";
import { LZ_EASE, LZ_SPRING, LZ_VIEWPORT, lzReveal } from "./motionConfig";

export function PricingAndFaq() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const proPrice = billing === "annual" ? 16 : 20;

  return (
    <section id="pricing" className="scroll-mt-24 border-t border-[#E8E8F0] bg-white px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Pricing Header */}
        <motion.div
          variants={lzReveal}
          initial="hidden"
          whileInView="visible"
          viewport={LZ_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
            Simple pricing
          </p>
          <h2 className="lz-display mt-3 text-[30px] font-bold leading-[1.12] text-[#0F111A] sm:text-[40px]">
            Start free. Scale when your team does.
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-[#525866]">
            Viewing boards, timelines, calendars, and reports is always free. AI credits only apply
            when you invoke Planz AI.
          </p>

          {/* Moving-pill Billing Toggle */}
          <div className="mt-7 inline-flex items-center rounded-full border border-[#E8E8F0] bg-[#FAFAFC] p-1">
            {(["monthly", "annual"] as const).map((period) => {
              const active = billing === period;
              return (
                <button
                  key={period}
                  type="button"
                  onClick={() => setBilling(period)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                    active ? "text-[#0F111A]" : "text-[#525866] hover:text-[#0F111A]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="billingToggle"
                      transition={LZ_SPRING}
                      className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(15,17,26,0.08)] ring-1 ring-inset ring-[#E8E8F0]"
                    />
                  )}
                  <span className="relative z-10 capitalize">{period}</span>
                  {period === "annual" && (
                    <span className="relative z-10 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                      Save 20%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Pricing Tiers */}
        <div className="mt-12 grid gap-5 lg:grid-cols-3 lg:items-stretch">
          {/* Free */}
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
            className="flex flex-col rounded-2xl border border-[#E8E8F0] bg-[#FAFAFC] p-6 sm:p-7"
          >
            <div>
              <h3 className="lz-display text-[19px] font-bold text-[#0F111A]">Free</h3>
              <p className="mt-1.5 text-[13.5px] text-[#525866]">
                For solo builders and testing Planz with your first project.
              </p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="lz-display text-[44px] font-bold tracking-[-0.03em] text-[#0F111A]">
                  $0
                </span>
                <span className="text-[13.5px] text-[#7B8194]">/ forever</span>
              </div>
              <p className="lz-mono mt-1.5 text-[11.5px] text-[#5B50F6]">
                100 welcome + 5 daily AI credits
              </p>
            </div>

            <ul className="mt-7 flex-1 space-y-3 text-[13.5px] text-[#0F111A]">
              {[
                "100 one-time welcome AI credits",
                "5 free daily AI credits (reset UTC)",
                "Core Kanban boards & timelines",
                "Local calendar & milestone tracking",
                "Human-in-the-loop AI approvals",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5B50F6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              to="/auth?mode=signup"
              className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#D4D4E4] bg-white text-[14px] font-semibold text-[#0F111A] transition-colors hover:border-[#5B50F6]/50 hover:bg-[#FAFAFF]"
            >
              Start free
            </Link>
          </motion.div>

          {/* Pro (Highlighted) */}
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
            className="relative flex flex-col rounded-2xl border-2 border-[#5B50F6] bg-white p-6 shadow-[0_24px_60px_rgba(91,80,246,0.14)] sm:p-7"
          >
            <span className="absolute -top-3.5 left-6 inline-flex items-center gap-1 rounded-full bg-[#5B50F6] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Most popular
            </span>

            <div>
              <h3 className="lz-display text-[19px] font-bold text-[#0F111A]">Pro</h3>
              <p className="mt-1.5 text-[13.5px] text-[#525866]">
                For founders and fast-moving teams shipping critical launches.
              </p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={proPrice}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="lz-display text-[44px] font-bold tracking-[-0.03em] text-[#0F111A]"
                  >
                    ${proPrice}
                  </motion.span>
                </AnimatePresence>
                <span className="text-[13.5px] text-[#7B8194]">
                  / mo {billing === "annual" ? "billed annually" : ""}
                </span>
              </div>
              <p className="lz-mono mt-1.5 text-[11.5px] text-[#5B50F6]">
                100 monthly + 5 daily AI credits
              </p>
            </div>

            <ul className="mt-7 flex-1 space-y-3 text-[13.5px] text-[#0F111A]">
              {[
                "Everything in Free",
                "100 monthly AI credits every cycle",
                "Advanced AI risk & workload analysis",
                "Reports & CSV / local PDF exports",
                "Extra credit packs (coming soon)",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5B50F6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#5B50F6]/20 bg-[#F6F5FF] px-3 py-2.5 text-[11.5px] text-[#4A3FE3]">
              <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <strong>Early Access:</strong> Online billing is opening soon—join the waitlist or
                activate Pro with a coupon code inside your account.
              </span>
            </div>

            <Link
              to="/auth?mode=signup&returnTo=/pricing"
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#5B50F6] text-[14px] font-semibold text-white shadow-[0_4px_16px_rgba(91,80,246,0.3)] transition-colors hover:bg-[#4A3FE3]"
            >
              Get Early Access to Pro
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          {/* Team */}
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
            className="flex flex-col rounded-2xl border border-[#E8E8F0] bg-[#FAFAFC] p-6 sm:p-7"
          >
            <div>
              <h3 className="lz-display text-[19px] font-bold text-[#0F111A]">Team</h3>
              <p className="mt-1.5 text-[13.5px] text-[#525866]">
                For growing organizations coordinating multiple squads and workspaces.
              </p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="lz-display text-[44px] font-bold tracking-[-0.03em] text-[#0F111A]">
                  Custom
                </span>
              </div>
              <p className="lz-mono mt-1.5 text-[11.5px] text-[#7B8194]">
                Tailored seats &amp; AI allowance
              </p>
            </div>

            <ul className="mt-7 flex-1 space-y-3 text-[13.5px] text-[#0F111A]">
              {[
                "Shared team workspaces & projects",
                "Owner, admin & member role permissions",
                "Private file storage & audit trails",
                "Expiring 7-day email invitations",
                "Priority onboarding & support",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5B50F6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              to="/auth?mode=signup&returnTo=/team"
              className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#D4D4E4] bg-white text-[14px] font-semibold text-[#0F111A] transition-colors hover:border-[#5B50F6]/50 hover:bg-[#FAFAFF]"
            >
              Set up a team workspace
            </Link>
          </motion.div>
        </div>

        {/* FAQ Accordion */}
        <div id="faq" className="mx-auto mt-24 max-w-3xl scroll-mt-24">
          <motion.div
            variants={lzReveal}
            initial="hidden"
            whileInView="visible"
            viewport={LZ_VIEWPORT}
            className="text-center"
          >
            <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
              FAQ
            </p>
            <h2 className="lz-display mt-3 text-[26px] font-bold text-[#0F111A] sm:text-[32px]">
              Questions, answered clearly.
            </h2>
          </motion.div>

          <div className="mt-8 divide-y divide-[#E8E8F0] rounded-2xl border border-[#E8E8F0] bg-[#FAFAFC]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-white/70 sm:px-6"
                  >
                    <span className="text-[15px] font-semibold text-[#0F111A]">{item.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.22, ease: LZ_EASE }}
                      className="shrink-0 text-[#525866]"
                    >
                      <ChevronDown className="h-4.5 w-4.5" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: LZ_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-[14px] leading-relaxed text-[#525866] sm:px-6">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
