import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LandingBrandMark } from "./LandingBrandMark";
import { LZ_VIEWPORT, lzReveal, scrollToSection } from "./motionConfig";

export function LandingFooter() {
  return (
    <>
      {/* Final High-Contrast CTA */}
      <section className="px-4 py-20 sm:px-6 lg:py-24">
        <motion.div
          variants={lzReveal}
          initial="hidden"
          whileInView="visible"
          viewport={LZ_VIEWPORT}
          className="lz-dark-spotlight relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center text-white shadow-[0_24px_70px_rgba(11,13,20,0.22)] sm:px-12 sm:py-20"
        >
          <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#B8B2FF]">
            Ready when you are
          </p>
          <h2 className="lz-display mx-auto mt-4 max-w-2xl text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-[46px]">
            Bring clarity to every project
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-[#A3AABF]">
            Launch your workspace in under two minutes with 100 welcome AI credits and 5 free
            daily credits—no card needed.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth?mode=signup"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#5B50F6] px-6 text-[14.5px] font-semibold text-white shadow-[0_8px_28px_rgba(91,80,246,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#4A3FE3]"
            >
              Start for free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex h-12 items-center rounded-xl border border-white/15 bg-white/[0.06] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-white/[0.12]"
            >
              Sign in
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Complete Multi-Column Footer */}
      <footer className="border-t border-[#E8E8F0] bg-white px-4 py-14 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              <LandingBrandMark size="sm" />
            </Link>
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-[#525866]">
              Human-in-the-loop AI project management for focused teams and fast-moving startups.
            </p>
          </div>

          <div>
            <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#0F111A]">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("product")}
                  className="transition-colors hover:text-[#0F111A]"
                >
                  Boards &amp; Views
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("ai")}
                  className="transition-colors hover:text-[#0F111A]"
                >
                  Planz AI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("workflow")}
                  className="transition-colors hover:text-[#0F111A]"
                >
                  Workflow
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("pricing")}
                  className="transition-colors hover:text-[#0F111A]"
                >
                  Pricing
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#0F111A]">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("faq")}
                  className="transition-colors hover:text-[#0F111A]"
                >
                  FAQ
                </button>
              </li>
              <li>
                <Link to="/auth" className="transition-colors hover:text-[#0F111A]">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/auth?mode=signup" className="transition-colors hover:text-[#0F111A]">
                  Create workspace
                </Link>
              </li>
              <li>
                <Link
                  to="/auth?mode=signup&returnTo=/ai-assistant"
                  className="transition-colors hover:text-[#0F111A]"
                >
                  Launch Planz AI
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#0F111A]">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              <li>
                <Link to="/privacy" className="transition-colors hover:text-[#0F111A]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-[#0F111A]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-6xl flex-col items-start justify-between gap-3 border-t border-[#EFEFF6] pt-6 text-[12.5px] text-[#7B8194] sm:flex-row sm:items-center">
          <p>© 2026 Planz. All rights reserved.</p>
          <p className="lz-mono text-[11.5px]">Plan smarter. Execute with clarity.</p>
        </div>
      </footer>
    </>
  );
}
