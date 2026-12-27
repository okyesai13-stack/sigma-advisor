import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LandingBrandMark } from "./LandingBrandMark";
import { LZ_EASE, scrollToSection } from "./motionConfig";

const NAV_LINKS = [
  { label: "Product", id: "product" },
  { label: "Planz AI", id: "ai" },
  { label: "Workflow", id: "workflow" },
  { label: "Pricing", id: "pricing" },
];

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border px-3.5 sm:px-5 transition-all duration-300 ${
          scrolled
            ? "border-[#E8E8F0] bg-white/85 shadow-[0_8px_30px_rgba(15,17,26,0.06)] backdrop-blur-xl"
            : "border-[#E8E8F0]/80 bg-white/70 backdrop-blur-lg"
        }`}
      >
        <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="shrink-0">
          <LandingBrandMark size="sm" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="rounded-lg px-3 py-1.5 text-[13.5px] font-medium text-[#525866] transition-colors hover:bg-[#F3F3F8] hover:text-[#0F111A]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/auth"
            className="hidden rounded-lg px-3 py-1.5 text-[13.5px] font-medium text-[#525866] transition-colors hover:bg-[#F3F3F8] hover:text-[#0F111A] sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            to="/auth?mode=signup"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#5B50F6] px-3.5 text-[13px] font-semibold text-white shadow-[0_2px_10px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] hover:shadow-[0_4px_16px_rgba(91,80,246,0.35)]"
          >
            Start free
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8F0] bg-white text-[#0F111A] transition-colors hover:bg-[#F5F5FA] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: LZ_EASE }}
            className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-2xl border border-[#E8E8F0] bg-white/95 p-3 shadow-[0_18px_40px_rgba(15,17,26,0.12)] backdrop-blur-xl md:hidden"
          >
            <nav aria-label="Mobile" className="grid gap-1">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[14px] font-medium text-[#0F111A] transition-colors hover:bg-[#F4F4FA]"
                >
                  {item.label}
                  <ArrowUpRight className="h-4 w-4 text-[#7B8194]" />
                </button>
              ))}
              <div className="my-1.5 border-t border-[#E8E8F0]" />
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] px-3.5 py-2.5 text-[14px] font-medium text-[#0F111A]"
              >
                Sign in
              </Link>
              <Link
                to="/auth?mode=signup"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5B50F6] px-3.5 py-2.5 text-[14px] font-semibold text-white"
              >
                Start free
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
