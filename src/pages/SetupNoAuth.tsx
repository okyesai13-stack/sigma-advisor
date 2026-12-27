import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useResume } from "@/contexts/ResumeContext";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, ArrowLeft, Loader2, Check, Sparkles } from "lucide-react";
import Seo from "@/components/Seo";
import { LZ_EASE } from "@/components/landing/motionConfig";

const STAGES = [
  { id: "idea", label: "Idea" },
  { id: "early", label: "Early-stage" },
  { id: "established", label: "Established" },
];

const STEPS = [
  { title: "Your business", sub: "Core concept & stage" },
  { title: "Your market", sub: "Industry & audience" },
  { title: "Review & context", sub: "Double-check & launch" },
];

const SetupNoAuth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { setBusiness } = useResume();

  const [step, setStep] = useState(0);
  const [businessName, setBusinessName] = useState("");
  const [pitch, setPitch] = useState("");
  const [stage, setStage] = useState("idea");
  const [industry, setIndustry] = useState("");
  const [targetMarket, setTargetMarket] = useState("");
  const [geography, setGeography] = useState("");
  const [rawContext, setRawContext] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  useEffect(() => {
    if (!editId) return;
    (async () => {
      const { data } = await supabase.from("business_store").select("*").eq("id", editId).maybeSingle();
      if (!data) return;
      setBusinessName(data.business_name || "");
      setPitch(data.pitch || "");
      setStage(data.stage || "idea");
      setIndustry(data.industry || "");
      setTargetMarket(data.target_market || "");
      setGeography(data.geography || "");
      setRawContext(data.raw_context || "");
    })();
  }, [editId]);

  const canSubmit = businessName.trim() && pitch.trim() && industry.trim() && targetMarket.trim();

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (!canSubmit) {
      toast({
        title: "Missing fields",
        description: "Business name, pitch, industry, and target market are required.",
        variant: "destructive",
      });
      return;
    }
    const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
    const activeUser = sessionData?.session?.user ?? user;
    if (sessionErr || !activeUser) {
      console.error("[setup] no active session", sessionErr);
      toast({ title: "Session expired", description: "Please sign in again.", variant: "destructive" });
      navigate("/auth");
      return;
    }

    setIsSubmitting(true);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out. Check your connection and try again.")), 15000),
    );

    try {
      console.log("[setup] inserting business for user", activeUser.id);
      const fields = {
        business_name: businessName.trim(),
        pitch: pitch.trim(),
        stage,
        industry: industry.trim(),
        target_market: targetMarket.trim(),
        geography: geography.trim() || null,
        raw_context: rawContext.trim() || null,
      };
      const cols = "id, business_name, pitch, stage, industry, target_market, geography";
      const insertPromise = editId
        ? supabase.from("business_store").update(fields).eq("id", editId).select(cols).single()
        : supabase.from("business_store").insert({ user_id: activeUser.id, ...fields }).select(cols).single();

      const { data, error } = (await Promise.race([insertPromise, timeoutPromise])) as any;

      console.log("[setup] insert result", { data, error });
      if (error) throw error;
      if (!data?.id) throw new Error("Brief was not saved. Please try again.");
      setBusiness(data as any);
      toast({ title: "Brief filed", description: "Convening the strategy office..." });
      navigate("/sigma");
    } catch (e: any) {
      console.error("[setup] insert failed", e);
      toast({
        title: "Couldn't save brief",
        description: e?.message || "Unknown error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls =
    "h-11 w-full rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] px-3.5 text-[14px] text-[#0F111A] placeholder:text-[#989FB2] outline-none transition-all focus:border-[#5B50F6] focus:bg-white focus:ring-4 focus:ring-[#5B50F6]/10";
  const areaCls =
    "min-h-[116px] w-full rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] px-3.5 py-3 text-[14px] text-[#0F111A] placeholder:text-[#989FB2] outline-none transition-all focus:border-[#5B50F6] focus:bg-white focus:ring-4 focus:ring-[#5B50F6]/10";

  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing lz-hero-grid min-h-full">
        <Seo
          title="Business Brief — Planz"
          description="Describe your business idea so the Planz strategy agents can analyze your market, competitors, plan, and finances."
          path="/setup"
          noindex
        />
        <header className="border-b border-[#E8E8F0] bg-white/85 backdrop-blur-lg">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 md:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#525866] hover:bg-[#F3F3F8] hover:text-[#0F111A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <span className="hidden h-4 w-px bg-[#E8E8F0] sm:block" />
              <span className="lz-mono hidden text-[11px] font-medium uppercase tracking-[0.1em] text-[#7B8194] sm:block">
                Step 1 of 2 — Business brief
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate("/analysis")}
              className="inline-flex h-8 items-center rounded-lg border border-[#E8E8F0] bg-white px-3 text-[12.5px] font-medium text-[#0F111A] hover:border-[#5B50F6]/40 hover:bg-[#FAFAFF]"
            >
              View dossier
            </button>
          </div>
        </header>

        <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:px-8 md:py-12 lg:grid-cols-[260px_1fr]">
          {/* Step Rail Sidebar */}
          <aside className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)] lg:self-start">
            <span className="lz-mono inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
              <Sparkles className="h-3 w-3" />
              {editId ? "Update & re-run" : "New strategy session"}
            </span>
            <nav className="mt-5 grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-2.5" aria-label="Brief progress">
              {STEPS.map((s, i) => {
                const active = step === i;
                const done = i < step;
                return (
                  <button
                    key={s.title}
                    type="button"
                    disabled={i > step}
                    onClick={() => setStep(i)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                      active
                        ? "border-[#5B50F6]/40 bg-[#F4F3FF] text-[#0F111A]"
                        : done
                        ? "border-[#E8E8F0] bg-white text-[#0F111A] hover:border-[#5B50F6]/30"
                        : "border-transparent bg-[#FAFAFC] text-[#989FB2] disabled:cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`lz-mono grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                        active
                          ? "bg-[#5B50F6] text-white"
                          : done
                          ? "bg-emerald-500 text-white"
                          : "bg-[#EAEAF3] text-[#7B8194]"
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <div className="hidden min-w-0 lg:block">
                      <p className="truncate text-[13px] font-semibold">{s.title}</p>
                      <p className="truncate text-[11px] text-[#7B8194]">{s.sub}</p>
                    </div>
                    <span className="truncate text-[12px] font-medium lg:hidden">{s.title}</span>
                  </button>
                );
              })}
            </nav>
            <p className="mt-6 hidden border-t border-[#EFEFF6] pt-4 text-[12.5px] leading-relaxed text-[#7B8194] lg:block">
              Six specialized AI agents analyze your brief in parallel to build your dossier.
            </p>
          </aside>

          {/* Elevated Form Card */}
          <section className="min-w-0 rounded-2xl border border-[#E8E8F0] bg-white p-6 shadow-[0_18px_50px_rgba(15,17,26,0.06)] sm:p-8">
            <div className="mb-7">
              <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
                Brief · {step + 1} of 3
              </p>
              <h1 className="lz-display mt-2 text-[28px] font-bold leading-tight text-[#0F111A] md:text-[34px]">
                {
                  [
                    editId ? "Refine your business brief." : "What are you building?",
                    "Find your place in the market.",
                    "Ready to brief your strategy team?",
                  ][step]
                }
              </h1>
              <p className="mt-2 text-[14.5px] text-[#525866]">
                {
                  [
                    "Start with the idea and where you are today.",
                    "Define the industry and audience your business serves.",
                    "Review your brief and add any context your agents should know.",
                  ][step]
                }
              </p>
              <div
                role="progressbar"
                aria-label="Brief progress"
                aria-valuenow={step + 1}
                aria-valuemin={0}
                aria-valuemax={3}
                className="mt-5 flex gap-2"
              >
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                      i <= step ? "bg-[#5B50F6]" : "bg-[#EFEFF6]"
                    }`}
                  />
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (step < 2) setStep(step + 1);
                else void handleSubmit();
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: LZ_EASE }}
                  className="space-y-5"
                >
                  {step === 0 && (
                    <>
                      <Field label="Business name">
                        <input
                          id="business-name"
                          aria-label="Business name"
                          required
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="e.g., Northwind Coffee Roasters"
                          className={inputCls}
                        />
                      </Field>
                      <Field label="One-line pitch">
                        <textarea
                          aria-label="One-line pitch"
                          required
                          value={pitch}
                          onChange={(e) => setPitch(e.target.value)}
                          placeholder="What it is, who it’s for, and why it matters."
                          className={areaCls}
                        />
                      </Field>
                      <Field label="Stage">
                        <div className="grid grid-cols-3 gap-2.5">
                          {STAGES.map((s) => {
                            const active = stage === s.id;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setStage(s.id)}
                                className={`h-11 rounded-xl border text-[13px] font-semibold transition-all ${
                                  active
                                    ? "border-[#5B50F6] bg-[#5B50F6] text-white shadow-[0_4px_14px_rgba(91,80,246,0.28)]"
                                    : "border-[#E8E8F0] bg-[#FAFAFC] text-[#525866] hover:border-[#5B50F6]/40 hover:text-[#0F111A]"
                                }`}
                              >
                                {s.label}
                              </button>
                            );
                          })}
                        </div>
                      </Field>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <Field label="Industry">
                        <input
                          aria-label="Industry"
                          required
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          placeholder="e.g., Specialty food & beverage"
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Target market">
                        <input
                          aria-label="Target market"
                          required
                          value={targetMarket}
                          onChange={(e) => setTargetMarket(e.target.value)}
                          placeholder="e.g., Urban professionals 25–45"
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Geography" hint="optional">
                        <input
                          aria-label="Geography"
                          value={geography}
                          onChange={(e) => setGeography(e.target.value)}
                          placeholder="e.g., North America, India, Global"
                          className={inputCls}
                        />
                      </Field>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <dl className="divide-y divide-[#EFEFF6] rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] px-4">
                        {[
                          ["Business", businessName],
                          ["Pitch", pitch],
                          ["Stage", STAGES.find((s) => s.id === stage)?.label],
                          ["Industry", industry],
                          ["Target market", targetMarket],
                          ["Geography", geography || "Not specified"],
                        ].map(([label, value]) => (
                          <div key={label} className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
                            <dt className="lz-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#7B8194]">
                              {label}
                            </dt>
                            <dd className="break-words text-[13.5px] font-medium text-[#0F111A]">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <Field label="Additional context" hint="optional">
                        <textarea
                          aria-label="Additional context"
                          value={rawContext}
                          onChange={(e) => setRawContext(e.target.value)}
                          placeholder="Existing notes, traction or constraints…"
                          className={areaCls}
                        />
                      </Field>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#EFEFF6] pt-6">
                <button
                  type="button"
                  disabled={step === 0 || isSubmitting}
                  onClick={() => setStep(step - 1)}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#E8E8F0] bg-white px-4 text-[13.5px] font-medium text-[#525866] transition-colors hover:bg-[#FAFAFC] hover:text-[#0F111A] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    (step === 0 && (!businessName.trim() || !pitch.trim())) ||
                    (step === 1 && (!industry.trim() || !targetMarket.trim())) ||
                    (step === 2 && !canSubmit)
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#5B50F6] px-5 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  {step < 2 ? "Continue" : editId ? "Update & re-run agents" : "Convene the agents"}
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
};

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div>
    <label className="flex items-center gap-2 text-[13px] font-semibold text-[#0F111A]">
      {label}{" "}
      {hint && <span className="text-[12px] font-normal text-[#7B8194]">— {hint}</span>}
    </label>
    <div className="mt-1.5">{children}</div>
  </div>
);

export default SetupNoAuth;
