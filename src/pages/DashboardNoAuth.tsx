import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useResume } from "@/contexts/ResumeContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  ArrowRight,
  RefreshCw,
  Plus,
  TrendingUp,
  Target,
  BarChart3,
  WalletCards,
  Megaphone,
  Cpu,
  Presentation,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  Clock3,
  Map,
  LayoutGrid,
} from "lucide-react";
import Seo from "@/components/Seo";
import { LZ_EASE, LZ_SPRING, LZ_VIEWPORT, lzReveal } from "@/components/landing/motionConfig";

type Json = any;

interface MarketRes {
  market_size: Json;
  tam_sam_som: Json;
  trends: Json[];
  target_audience: Json[];
  opportunities: Json[];
  risks: Json[];
  summary: string | null;
}
interface CompRes {
  competitors: any[];
  swot: Json;
  positioning: Json;
  differentiation: any[];
  summary: string | null;
}
interface PlanRes {
  executive_summary: string | null;
  value_proposition: string | null;
  business_model: Json;
  go_to_market: Json;
  milestones: any[];
  risks: any[];
  team_needs: any[];
}
interface FinRes {
  revenue_streams: any[];
  cost_structure: any[];
  projections_3yr: any[];
  unit_economics: Json;
  funding_needs: Json;
  key_assumptions: any[];
  summary: string | null;
}

const DOSSIER_SUMMARY = [
  { icon: TrendingUp, title: "Market", label: "Research filed", key: "market" },
  { icon: Target, title: "Position", label: "Competitive map", key: "comp" },
  { icon: BarChart3, title: "Plan", label: "Roadmap ready", key: "plan" },
  { icon: WalletCards, title: "Finance", label: "Model prepared", key: "fin" },
  { icon: Megaphone, title: "Marketing", label: "Strategy ready", key: "mkt" },
  { icon: Cpu, title: "AI Ops", label: "Blueprint ready", key: "aio" },
] as const;

const DashboardNoAuth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { business, clearSession, isReady, reload, setBusiness, resultsVersion } = useResume();
  const [allBiz, setAllBiz] = useState<any[]>([]);
  const [activeNavKey, setActiveNavKey] = useState<string>("market");

  useEffect(() => {
    if (!isReady) return;
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) return;
      const { data } = await supabase
        .from("business_store")
        .select("id, business_name, pitch, stage, industry, target_market, geography, created_at")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });
      setAllBiz(data || []);
    })();
  }, [isReady, business?.id]);

  const [loading, setLoading] = useState(true);
  const [triedReload, setTriedReload] = useState(false);
  const [market, setMarket] = useState<MarketRes | null>(null);
  const [comp, setComp] = useState<CompRes | null>(null);
  const [plan, setPlan] = useState<PlanRes | null>(null);
  const [fin, setFin] = useState<FinRes | null>(null);
  const [mkt, setMkt] = useState<any | null>(null);
  const [aio, setAio] = useState<any | null>(null);

  useEffect(() => {
    if (!isReady) return;
    if (!business) {
      if (!triedReload) {
        setTriedReload(true);
        reload().catch(() => {});
        return;
      }
      setLoading(false);
      return;
    }
    loadAll();
  }, [business?.id, isReady, triedReload]);

  useEffect(() => {
    if (resultsVersion > 0 && business?.id) loadAll(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsVersion]);

  const loadAll = async (silent = false) => {
    if (!business) return;
    if (!silent) setLoading(true);
    try {
      const [m, c, p, f, mk, ai] = await Promise.all([
        supabase
          .from("market_research_result")
          .select("*")
          .eq("business_id", business.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("competitor_analysis_result")
          .select("*")
          .eq("business_id", business.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("business_plan_result")
          .select("*")
          .eq("business_id", business.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("financial_model_result")
          .select("*")
          .eq("business_id", business.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        (supabase as any)
          .from("marketing_strategy_result")
          .select("*")
          .eq("business_id", business.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        (supabase as any)
          .from("ai_operations_result")
          .select("*")
          .eq("business_id", business.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      setAio(ai.data as any);
      setMkt(mk.data as any);
      setMarket(m.data as any);
      setComp(c.data as any);
      setPlan(p.data as any);
      setFin(f.data as any);
    } catch {
      toast({ title: "Failed to load dossier", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (key: string) => {
    setActiveNavKey(key);
    document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith("section-")) return;
    setActiveNavKey(hash.replace("section-", ""));
    let tries = 0;
    const t = setInterval(() => {
      const el = document.getElementById(hash);
      if (el || ++tries > 20) {
        clearInterval(t);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 250);
    return () => clearInterval(t);
  }, []);

  if (loading || (!business && !triedReload)) {
    return (
      <div className="planz-landing flex min-h-full items-center justify-center p-8">
        <div className="rounded-2xl border border-[#E8E8F0] bg-white px-8 py-7 text-center shadow-[0_12px_36px_rgba(15,17,26,0.05)]">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#5B50F6]" />
          <p className="mt-3 text-[13.5px] font-medium text-[#525866]">
            Loading your strategy dossier…
          </p>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="planz-landing lz-hero-grid flex min-h-full items-center justify-center px-5 py-16">
        <div className="max-w-md rounded-2xl border border-[#E8E8F0] bg-white p-8 text-center shadow-[0_18px_50px_rgba(15,17,26,0.07)]">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-[#F2F1FF] text-[#5B50F6]">
            <Sparkles className="h-5 w-5" />
          </span>
          <p className="lz-mono mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
            Strategy dossier
          </p>
          <h1 className="lz-display mt-2 text-[26px] font-bold text-[#0F111A]">
            No brief on file yet.
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#525866]">
            File a business brief and convene the six AI agents to generate your full dossier.
          </p>
          <Button
            onClick={() => navigate("/setup")}
            className="mt-6 h-11 rounded-xl bg-[#5B50F6] px-5 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(91,80,246,0.28)] hover:bg-[#4A3FE3]"
          >
            File a brief <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  const readyMap: Record<string, boolean> = {
    market: !!market,
    comp: !!comp,
    plan: !!plan,
    fin: !!fin,
    mkt: !!mkt,
    aio: !!aio,
  };
  const completedCount = Object.values(readyMap).filter(Boolean).length;
  const hasAny = completedCount > 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing min-h-full pb-16">
        <Seo
          title="Strategy Dashboard — Planz"
          description="Your complete AI-generated strategy dossier: market research, competitor analysis, business plan, financial model, marketing strategy, and AI operations blueprint."
          path="/analysis"
          noindex
        />

        {/* Hero Header */}
        <header className="lz-hero-grid border-b border-[#E8E8F0] px-5 py-8 md:px-10 md:py-10">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="lz-mono inline-flex items-center gap-1.5 rounded-full border border-[#5B50F6]/20 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A3FE3]">
                    <Sparkles className="h-3 w-3" />
                    Strategy dossier
                  </span>
                  <span
                    className={`lz-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      completedCount === 6
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        completedCount === 6 ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    {completedCount}/6 agents filed
                  </span>
                </div>

                <h1 className="lz-display mt-4 text-[32px] font-bold leading-[1.1] text-[#0F111A] md:text-[42px]">
                  {business.business_name}
                </h1>
                <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-[#525866]">
                  {business.pitch}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="lz-mono rounded-full border border-[#E8E8F0] bg-white px-3 py-1 text-[11.5px] text-[#525866]">
                    Stage · <strong className="font-medium text-[#0F111A]">{business.stage}</strong>
                  </span>
                  {business.industry && (
                    <span className="lz-mono rounded-full border border-[#E8E8F0] bg-white px-3 py-1 text-[11.5px] text-[#525866]">
                      Industry ·{" "}
                      <strong className="font-medium text-[#0F111A]">{business.industry}</strong>
                    </span>
                  )}
                  {business.target_market && (
                    <span className="lz-mono rounded-full border border-[#E8E8F0] bg-white px-3 py-1 text-[11.5px] text-[#525866]">
                      Market ·{" "}
                      <strong className="font-medium text-[#0F111A]">
                        {business.target_market}
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 lg:shrink-0 lg:justify-end">
                <Button
                  size="sm"
                  onClick={() => navigate("/deck")}
                  className="h-9 rounded-lg bg-[#5B50F6] px-3.5 text-[13px] font-semibold text-white shadow-[0_4px_14px_rgba(91,80,246,0.28)] hover:bg-[#4A3FE3]"
                >
                  <Presentation className="h-3.5 w-3.5" /> Pitch deck
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/stress-test/${business.id}`)}
                  className="h-9 rounded-lg border-[#D4D4E4] bg-white px-3.5 text-[13px] font-medium text-[#0F111A] hover:border-[#5B50F6]/40 hover:bg-[#FAFAFF]"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-500" /> Stress test
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/roadmap/${business.id}`)}
                  className="h-9 rounded-lg border-[#D4D4E4] bg-white px-3.5 text-[13px] font-medium text-[#0F111A] hover:border-[#5B50F6]/40 hover:bg-[#FAFAFF]"
                >
                  <Map className="h-3.5 w-3.5 text-[#5B50F6]" /> Roadmap
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/workspace/${business.id}`)}
                  className="h-9 rounded-lg border-[#D4D4E4] bg-white px-3.5 text-[13px] font-medium text-[#0F111A] hover:border-[#5B50F6]/40 hover:bg-[#FAFAFF]"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-[#525866]" /> Canvas
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/setup?edit=${business.id}`)}
                  className="h-9 rounded-lg border-[#E8E8F0] bg-white px-3 text-[13px] text-[#525866] hover:text-[#0F111A]"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Re-run
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    clearSession();
                    navigate("/setup");
                  }}
                  className="h-9 rounded-lg px-3 text-[13px] text-[#525866] hover:bg-white hover:text-[#0F111A]"
                >
                  <Plus className="h-3.5 w-3.5" /> New brief
                </Button>
              </div>
            </div>

            {/* Saved analyses switcher */}
            {allBiz.length > 1 && (
              <div className="mt-7 border-t border-[#E8E8F0] pt-5">
                <p className="lz-mono mb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                  Switch analysis ({allBiz.length})
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {allBiz.map((b) => {
                    const active = b.id === business.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          const { created_at: _c, ...rest } = b;
                          void _c;
                          setBusiness(rest);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-all ${
                          active
                            ? "border-[#5B50F6] bg-[#F4F3FF] shadow-[0_2px_10px_rgba(91,80,246,0.12)]"
                            : "border-[#E8E8F0] bg-white hover:border-[#5B50F6]/40"
                        }`}
                      >
                        <p className="text-[13px] font-semibold text-[#0F111A]">
                          {b.business_name}
                        </p>
                        <p className="lz-mono text-[10.5px] text-[#7B8194]">
                          {new Date(b.created_at).toLocaleDateString()} · {b.stage}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Sticky Moving-Pill Dossier Nav */}
        {hasAny && (
          <div className="sticky top-0 z-30 border-b border-[#E8E8F0] bg-white/85 px-4 py-2.5 backdrop-blur-xl md:px-10">
            <div className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto">
              {DOSSIER_SUMMARY.map(({ icon: Icon, title, label, key }) => {
                const ready = readyMap[key];
                const isActive = activeNavKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => scrollToSection(key)}
                    className={`relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-left transition-colors ${
                      isActive ? "text-[#0F111A]" : "text-[#525866] hover:text-[#0F111A]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="dossierSectionTab"
                        transition={LZ_SPRING}
                        className="absolute inset-0 rounded-xl bg-[#F2F1FF] ring-1 ring-inset ring-[#5B50F6]/20"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-3.5 w-3.5 ${
                        isActive ? "text-[#5B50F6]" : "text-[#7B8194]"
                      }`}
                    />
                    <span className="relative z-10 whitespace-nowrap text-[12.5px] font-semibold">
                      {title}
                    </span>
                    <span
                      title={ready ? label : "Pending"}
                      className={`relative z-10 h-1.5 w-1.5 rounded-full ${
                        ready ? "bg-emerald-500" : "bg-amber-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state when brief has no agent results yet */}
        {!hasAny && (
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-10">
            <div className="rounded-2xl border border-dashed border-[#D4D4E4] bg-white p-12 text-center">
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-[#F2F1FF] text-[#5B50F6]">
                <Clock3 className="h-5 w-5" />
              </span>
              <h2 className="lz-display mt-4 text-[22px] font-bold text-[#0F111A]">
                No analysis filed yet for this business
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[14.5px] text-[#525866]">
                Run the six-agent strategy session to generate market research, competitor mapping,
                financials, marketing, and AI ops blueprints.
              </p>
              <Button
                onClick={() => navigate("/sigma")}
                className="mt-6 h-11 rounded-xl bg-[#5B50F6] px-5 text-[14px] font-semibold text-white hover:bg-[#4A3FE3]"
              >
                Run the strategy session <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Dossier Sections */}
        <div className="mx-auto max-w-6xl space-y-12 px-5 pt-10 md:px-10">
          {/* Executive Summary */}
          {plan?.executive_summary && (
            <Section number="01" title="Executive Summary" id="section-summary">
              <div className="lz-dark-spotlight rounded-2xl border border-white/10 p-6 text-white shadow-[0_20px_50px_rgba(11,13,20,0.16)] sm:p-8">
                <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8B2FF]">
                  Key thesis
                </p>
                <p className="lz-display mt-3 max-w-4xl text-balance text-[22px] font-semibold leading-[1.35] text-white md:text-[26px]">
                  {plan.executive_summary}
                </p>
                {plan.value_proposition && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8E96B0]">
                      Value proposition
                    </p>
                    <p className="mt-2 max-w-3xl text-[15.5px] leading-relaxed text-[#E3E7F5]">
                      {plan.value_proposition}
                    </p>
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* Market Research */}
          {market && (
            <Section number="02" title="Market Research" id="section-market">
              {market.summary && (
                <p className="mb-6 max-w-3xl text-[15.5px] leading-relaxed text-[#525866]">
                  {market.summary}
                </p>
              )}

              {market.tam_sam_som && (
                <div className="mb-5 grid gap-3.5 md:grid-cols-3">
                  {(["tam", "sam", "som"] as const).map((k) => (
                    <div
                      key={k}
                      className="rounded-2xl border border-[#E8E8F0] bg-white p-6 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                    >
                      <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7B8194]">
                        {k}
                      </p>
                      <p className="lz-display mt-2 text-[30px] font-bold text-[#5B50F6]">
                        {market.tam_sam_som?.[k]?.value || "—"}
                      </p>
                      {market.tam_sam_som?.[k]?.note && (
                        <p className="mt-2 text-[12.5px] leading-relaxed text-[#525866]">
                          {market.tam_sam_som[k].note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <Grid2>
                <Block title="Key trends">
                  <Bullets
                    items={(market.trends || []).map((t: any) =>
                      typeof t === "string" ? t : t.title || t.trend || JSON.stringify(t),
                    )}
                  />
                </Block>
                <Block title="Target audience">
                  <Bullets
                    items={(market.target_audience || []).map((a: any) =>
                      typeof a === "string"
                        ? a
                        : a.segment || a.title || a.name || JSON.stringify(a),
                    )}
                  />
                </Block>
                <Block title="Opportunities" accent="emerald">
                  <Bullets
                    color="emerald"
                    items={(market.opportunities || []).map((o: any) =>
                      typeof o === "string" ? o : o.title || o.opportunity || JSON.stringify(o),
                    )}
                  />
                </Block>
                <Block title="Risks" accent="rose">
                  <Bullets
                    color="rose"
                    items={(market.risks || []).map((r: any) =>
                      typeof r === "string" ? r : r.title || r.risk || JSON.stringify(r),
                    )}
                  />
                </Block>
              </Grid2>
            </Section>
          )}

          {/* Competitor Analysis */}
          {comp && (
            <Section number="03" title="Competitor Analysis" id="section-comp">
              {comp.summary && (
                <p className="mb-6 max-w-3xl text-[15.5px] leading-relaxed text-[#525866]">
                  {comp.summary}
                </p>
              )}

              {comp.competitors?.length > 0 && (
                <div className="mb-5 overflow-hidden rounded-2xl border border-[#E8E8F0] bg-white shadow-[0_2px_10px_rgba(15,17,26,0.03)]">
                  <div className="divide-y divide-[#EFEFF6]">
                    {comp.competitors.map((c: any, i: number) => (
                      <div key={i} className="grid gap-4 p-5 md:grid-cols-12 md:items-start">
                        <span className="lz-mono text-[12px] font-semibold text-[#5B50F6] md:col-span-1">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="md:col-span-4">
                          <h4 className="lz-display text-[17px] font-bold text-[#0F111A]">
                            {c.name || c.company}
                          </h4>
                          {c.type && (
                            <span className="lz-mono mt-1.5 inline-block rounded-full border border-[#E8E8F0] bg-[#FAFAFC] px-2.5 py-0.5 text-[10.5px] text-[#525866]">
                              {c.type}
                            </span>
                          )}
                        </div>
                        <div className="space-y-2 md:col-span-7">
                          <p className="text-[13.5px] leading-relaxed text-[#525866]">
                            {c.description || c.positioning || c.notes}
                          </p>
                          <div className="flex flex-wrap gap-2 text-[12px]">
                            {c.strengths && (
                              <span className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-emerald-800">
                                <strong>Strength:</strong>{" "}
                                {Array.isArray(c.strengths) ? c.strengths.join(", ") : c.strengths}
                              </span>
                            )}
                            {c.weaknesses && (
                              <span className="rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1 text-amber-800">
                                <strong>Weakness:</strong>{" "}
                                {Array.isArray(c.weaknesses)
                                  ? c.weaknesses.join(", ")
                                  : c.weaknesses}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {comp.swot && (
                <div className="mb-5 grid gap-3.5 md:grid-cols-2">
                  {(
                    [
                      ["strengths", "emerald"],
                      ["weaknesses", "amber"],
                      ["opportunities", "indigo"],
                      ["threats", "rose"],
                    ] as const
                  ).map(([k, tone]) => (
                    <Block key={k} title={k} accent={tone}>
                      <Bullets color={tone} items={comp.swot?.[k] || []} />
                    </Block>
                  ))}
                </div>
              )}

              {comp.differentiation && comp.differentiation.length > 0 && (
                <Block title="Differentiation">
                  <Bullets
                    items={comp.differentiation.map((d: any) =>
                      typeof d === "string" ? d : d.title || d.angle || JSON.stringify(d),
                    )}
                  />
                </Block>
              )}
            </Section>
          )}

          {/* Business Plan */}
          {plan && (plan.business_model || plan.go_to_market || plan.milestones?.length) && (
            <Section number="04" title="Business Plan" id="section-plan">
              <div className="space-y-3.5">
                {plan.business_model && (
                  <Block title="Business model">
                    <KeyValue obj={plan.business_model} />
                  </Block>
                )}
                {plan.go_to_market && (
                  <Block title="Go-to-market">
                    <KeyValue obj={plan.go_to_market} />
                  </Block>
                )}
              </div>

              <Grid2>
                {plan.milestones?.length > 0 && (
                  <Block title="Milestones">
                    <ol className="space-y-3.5">
                      {plan.milestones.map((m: any, i: number) => (
                        <li key={i} className="flex gap-3">
                          <span className="lz-mono grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#F2F1FF] text-[11px] font-semibold text-[#5B50F6]">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <p className="text-[14px] font-semibold text-[#0F111A]">
                              {m.title || m.milestone || m.name}
                            </p>
                            {m.timeline && (
                              <p className="lz-mono mt-0.5 text-[11px] text-[#7B8194]">
                                {m.timeline}
                              </p>
                            )}
                            {m.description && (
                              <p className="mt-1 text-[13px] leading-relaxed text-[#525866]">
                                {m.description}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </Block>
                )}
                {plan.risks?.length > 0 && (
                  <Block title="Risk register" accent="rose">
                    <Bullets
                      color="rose"
                      items={plan.risks.map((r: any) =>
                        typeof r === "string" ? r : r.title || r.risk || JSON.stringify(r),
                      )}
                    />
                  </Block>
                )}
                {plan.team_needs?.length > 0 && (
                  <Block title="Team needs">
                    <Bullets
                      items={plan.team_needs.map((t: any) =>
                        typeof t === "string" ? t : t.role || t.title || JSON.stringify(t),
                      )}
                    />
                  </Block>
                )}
              </Grid2>
            </Section>
          )}

          {/* Financial Model */}
          {fin && (
            <Section number="05" title="Financial Model" id="section-fin">
              {fin.summary && (
                <p className="mb-6 max-w-3xl text-[15.5px] leading-relaxed text-[#525866]">
                  {fin.summary}
                </p>
              )}

              {fin.projections_3yr?.length > 0 && (
                <div className="mb-5 overflow-hidden rounded-2xl border border-[#E8E8F0] bg-white shadow-[0_2px_10px_rgba(15,17,26,0.03)]">
                  <div className="border-b border-[#EFEFF6] px-6 py-4">
                    <Label>3-Year projections</Label>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-[13.5px]">
                      <thead className="bg-[#FAFAFC]">
                        <tr className="border-b border-[#EFEFF6]">
                          <th className="lz-mono px-6 py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                            Year
                          </th>
                          <th className="lz-mono px-6 py-3 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                            Revenue
                          </th>
                          <th className="lz-mono px-6 py-3 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                            Costs
                          </th>
                          <th className="lz-mono px-6 py-3 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                            Profit
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEFF6]">
                        {fin.projections_3yr.map((y: any, i: number) => (
                          <tr key={i} className="transition-colors hover:bg-[#FAFAFF]">
                            <td className="lz-display px-6 py-3.5 text-[15px] font-semibold text-[#0F111A]">
                              {y.year || `Year ${i + 1}`}
                            </td>
                            <td className="lz-mono px-6 py-3.5 text-right text-[#0F111A]">
                              {y.revenue || "—"}
                            </td>
                            <td className="lz-mono px-6 py-3.5 text-right text-[#525866]">
                              {y.costs || y.expenses || "—"}
                            </td>
                            <td className="lz-mono px-6 py-3.5 text-right font-semibold text-[#5B50F6]">
                              {y.profit || y.net_income || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <Grid2>
                {fin.revenue_streams?.length > 0 && (
                  <Block title="Revenue streams" accent="emerald">
                    <Bullets
                      color="emerald"
                      items={fin.revenue_streams.map((r: any) =>
                        typeof r === "string"
                          ? r
                          : `${r.name || r.stream}${r.amount ? ` — ${r.amount}` : ""}`,
                      )}
                    />
                  </Block>
                )}
                {fin.cost_structure?.length > 0 && (
                  <Block title="Cost structure">
                    <Bullets
                      items={fin.cost_structure.map((c: any) =>
                        typeof c === "string"
                          ? c
                          : `${c.category || c.name}${c.amount ? ` — ${c.amount}` : ""}`,
                      )}
                    />
                  </Block>
                )}
                {fin.unit_economics && (
                  <Block title="Unit economics">
                    <KeyValue obj={fin.unit_economics} />
                  </Block>
                )}
                {fin.funding_needs && (
                  <Block title="Funding needs">
                    <KeyValue obj={fin.funding_needs} />
                  </Block>
                )}
              </Grid2>

              {fin.key_assumptions?.length > 0 && (
                <div className="mt-3.5">
                  <Block title="Key assumptions">
                    <Bullets
                      items={fin.key_assumptions.map((a: any) =>
                        typeof a === "string" ? a : JSON.stringify(a),
                      )}
                    />
                  </Block>
                </div>
              )}
            </Section>
          )}

          {/* Marketing Strategy */}
          {mkt && (
            <Section number="06" title="Marketing Plan & Strategy" id="section-mkt">
              {mkt.summary && (
                <p className="mb-6 max-w-3xl text-[15.5px] leading-relaxed text-[#525866]">
                  {mkt.summary}
                </p>
              )}
              {mkt.positioning && Object.keys(mkt.positioning).length > 0 && (
                <Block title="Positioning">
                  <KeyValue obj={mkt.positioning} />
                </Block>
              )}
              {mkt.personas?.length > 0 && (
                <div className="mt-3.5 grid gap-3.5 md:grid-cols-3">
                  {mkt.personas.map((p: any, i: number) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                    >
                      <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
                        Persona {String(i + 1).padStart(2, "0")}
                      </p>
                      <h4 className="lz-display mt-2 text-[17px] font-bold text-[#0F111A]">
                        {p.name}
                      </h4>
                      {p.description && (
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#525866]">
                          {p.description}
                        </p>
                      )}
                      {p.pain_points && (
                        <p className="mt-3 rounded-lg bg-[#FAFAFC] px-3 py-2 text-[12px] text-[#3A4050]">
                          <strong className="text-[#0F111A]">Pain:</strong> {p.pain_points}
                        </p>
                      )}
                      {p.where_to_reach && (
                        <p className="mt-1.5 px-1 text-[12px] text-[#525866]">
                          <strong className="text-[#0F111A]">Reach:</strong> {p.where_to_reach}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {mkt.channels?.length > 0 && (
                <div className="mt-3.5">
                  <Block title="Channel mix">
                    <div className="divide-y divide-[#EFEFF6]">
                      {mkt.channels.map((c: any, i: number) => (
                        <div
                          key={i}
                          className="grid gap-2 py-3 text-[13.5px] md:grid-cols-[1fr_auto_2fr_auto] md:items-center md:gap-4"
                        >
                          <span className="font-semibold text-[#0F111A]">{c.channel}</span>
                          <span className="lz-mono w-fit rounded-full border border-[#5B50F6]/20 bg-[#F2F1FF] px-2.5 py-0.5 text-[11px] font-medium text-[#4A3FE3]">
                            {c.priority}
                          </span>
                          <span className="text-[#525866]">{c.tactic}</span>
                          <span className="lz-mono font-semibold text-[#0F111A]">
                            {c.budget_share}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Block>
                </div>
              )}
              <Grid2>
                {mkt.content_pillars?.length > 0 && (
                  <Block title="Content pillars">
                    <Bullets
                      items={mkt.content_pillars.map((c: any) =>
                        typeof c === "string"
                          ? c
                          : `${c.pillar}${c.examples ? ` — ${c.examples}` : ""}`,
                      )}
                    />
                  </Block>
                )}
                {mkt.campaigns?.length > 0 && (
                  <Block title="Campaigns">
                    <Bullets
                      items={mkt.campaigns.map((c: any) =>
                        typeof c === "string"
                          ? c
                          : `${c.name}: ${c.objective || ""}${c.timeline ? ` (${c.timeline})` : ""}`,
                      )}
                    />
                  </Block>
                )}
                {mkt.kpis?.length > 0 && (
                  <Block title="KPIs" accent="emerald">
                    <Bullets
                      color="emerald"
                      items={mkt.kpis.map((k: any) =>
                        typeof k === "string" ? k : `${k.metric} — ${k.target}`,
                      )}
                    />
                  </Block>
                )}
                {mkt.budget && Object.keys(mkt.budget).length > 0 && (
                  <Block title="Marketing budget">
                    <KeyValue obj={mkt.budget} />
                  </Block>
                )}
              </Grid2>
              {mkt.roadmap_90_days?.length > 0 && (
                <div className="mt-3.5 grid gap-3.5 md:grid-cols-3">
                  {mkt.roadmap_90_days.map((r: any, i: number) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                    >
                      <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
                        {r.phase}
                      </p>
                      <p className="lz-display mt-2 text-[16px] font-bold text-[#0F111A]">
                        {r.focus}
                      </p>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-[#525866]">
                        {r.actions}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          )}

          {/* AI Operations */}
          {aio && (
            <Section number="07" title="AI Operations & Automation Blueprint" id="section-aio">
              {aio.summary && (
                <p className="mb-6 max-w-3xl text-[15.5px] leading-relaxed text-[#525866]">
                  {aio.summary}
                </p>
              )}
              <div className="mb-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  [
                    "AI readiness",
                    aio.readiness?.score != null ? `${aio.readiness.score}/100` : "—",
                    aio.readiness?.level,
                  ],
                  ["Hours saved / week", aio.roi?.weekly_hours_saved, "Projected"],
                  [
                    "Overhead reduction",
                    aio.roi?.overhead_reduction,
                    aio.roi?.payback_period ? `Payback ${aio.roi.payback_period}` : "",
                  ],
                  ["Monthly tool cost", aio.roi?.monthly_tool_cost, "Estimated"],
                ].map(([k, v, n]) => (
                  <div
                    key={k as string}
                    className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                  >
                    <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                      {k}
                    </p>
                    <p className="lz-display mt-2 text-[28px] font-bold text-[#5B50F6]">
                      {v || "—"}
                    </p>
                    {n && <p className="mt-1.5 text-[12px] text-[#525866]">{n}</p>}
                  </div>
                ))}
              </div>
              {aio.readiness?.biggest_pain_point && (
                <Block title="Biggest pain point" accent="amber">
                  <p className="text-[15.5px] font-semibold text-[#0F111A]">
                    {aio.readiness.biggest_pain_point}
                  </p>
                  {aio.readiness.explanation && (
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#525866]">
                      {aio.readiness.explanation}
                    </p>
                  )}
                </Block>
              )}
              {aio.quick_wins?.length > 0 && (
                <div className="mt-4">
                  <Label>Quick wins · first 2 weeks</Label>
                  <div className="mt-2.5 grid gap-3.5 md:grid-cols-2">
                    {aio.quick_wins.map((w: any, i: number) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="lz-display text-[17px] font-bold text-[#0F111A]">
                            {w.title}
                          </h4>
                          <span className="lz-mono shrink-0 rounded-full border border-[#5B50F6]/20 bg-[#F2F1FF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#4A3FE3]">
                            {w.difficulty}
                          </span>
                        </div>
                        {w.pain_point && (
                          <p className="mt-2 text-[12.5px] text-[#525866]">
                            <strong className="text-[#0F111A]">Pain:</strong> {w.pain_point}
                          </p>
                        )}
                        {w.solution && (
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#525866]">
                            {w.solution}
                          </p>
                        )}
                        <div className="mt-3.5 flex flex-wrap gap-2 text-[11px]">
                          {w.tools && (
                            <span className="lz-mono rounded-lg bg-[#F2F1FF] px-2.5 py-1 font-medium text-[#4A3FE3]">
                              {w.tools}
                            </span>
                          )}
                          {w.hours_saved_per_week && (
                            <span className="lz-mono rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                              {w.hours_saved_per_week} hrs/wk
                            </span>
                          )}
                          {w.timeline && (
                            <span className="lz-mono rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] px-2.5 py-1 text-[#525866]">
                              {w.timeline}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {aio.systemic_automations?.length > 0 && (
                <div className="mt-4">
                  <Block title="Systemic automations · months 1–3">
                    <div className="divide-y divide-[#EFEFF6]">
                      {aio.systemic_automations.map((a: any, i: number) => (
                        <div key={i} className="py-4 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="lz-mono rounded-md bg-[#F2F1FF] px-2 py-0.5 text-[11px] font-semibold text-[#5B50F6]">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <p className="text-[14.5px] font-semibold text-[#0F111A]">{a.title}</p>
                            {a.timeline && (
                              <span className="lz-mono text-[11px] text-[#7B8194]">
                                {a.timeline}
                              </span>
                            )}
                          </div>
                          {a.workflow && (
                            <p className="lz-mono mt-1.5 text-[11px] uppercase tracking-[0.08em] text-[#7B8194]">
                              {a.workflow}
                            </p>
                          )}
                          {a.how_it_works && (
                            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#525866]">
                              {a.how_it_works}
                            </p>
                          )}
                          {a.impact && (
                            <p className="mt-1.5 text-[13px] text-[#0F111A]">
                              <span className="text-[#7B8194]">Impact: </span>
                              {a.impact}
                            </p>
                          )}
                          {a.tools && (
                            <p className="lz-mono mt-1.5 text-[11.5px] font-medium text-[#5B50F6]">
                              {a.tools}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </Block>
                </div>
              )}
              <Grid2>
                {aio.tool_stack?.length > 0 && (
                  <Block title="Recommended AI tool stack">
                    <Bullets
                      items={aio.tool_stack.map((t: any) =>
                        typeof t === "string"
                          ? t
                          : `${t.tool} (${t.category}) — ${t.purpose}${t.est_cost ? ` · ${t.est_cost}` : ""}`,
                      )}
                    />
                  </Block>
                )}
                {aio.defensibility && Object.keys(aio.defensibility).length > 0 && (
                  <Block title="AI threat & moat">
                    <KeyValue obj={aio.defensibility} />
                  </Block>
                )}
              </Grid2>
            </Section>
          )}
        </div>
      </div>
    </MotionConfig>
  );
};

/* --- Building blocks --- */
const ACCENT_DOT: Record<string, string> = {
  indigo: "bg-[#5B50F6]",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

const Section = ({
  number,
  title,
  id,
  children,
}: {
  number: string;
  title: string;
  id?: string;
  children: React.ReactNode;
}) => (
  <motion.section
    id={id}
    variants={lzReveal}
    initial="hidden"
    whileInView="visible"
    viewport={LZ_VIEWPORT}
    className="scroll-mt-24"
  >
    <div className="mb-6 flex items-center gap-3.5 border-b border-[#E8E8F0] pb-4">
      <span className="lz-mono grid h-8 min-w-8 place-items-center rounded-lg border border-[#5B50F6]/20 bg-[#F2F1FF] px-2 text-[11.5px] font-semibold text-[#5B50F6]">
        {number}
      </span>
      <h2 className="lz-display text-[24px] font-bold text-[#0F111A] md:text-[28px]">{title}</h2>
    </div>
    {children}
  </motion.section>
);

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="lz-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
    {children}
  </p>
);

const Block = ({
  title,
  accent,
  children,
}: {
  title: string;
  accent?: "indigo" | "emerald" | "amber" | "rose";
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)] sm:p-6">
    <div className="flex items-center gap-2">
      {accent && <span className={`h-2 w-2 rounded-full ${ACCENT_DOT[accent]}`} />}
      <Label>{title}</Label>
    </div>
    <div className="mt-3.5">{children}</div>
  </div>
);

const Grid2 = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-3.5 grid gap-3.5 md:grid-cols-2">{children}</div>
);

const Bullets = ({
  items,
  color = "indigo",
}: {
  items: any[];
  color?: "indigo" | "emerald" | "amber" | "rose";
}) => {
  if (!items || items.length === 0)
    return <p className="text-[13.5px] italic text-[#7B8194]">None.</p>;
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-[#3A4050]">
          {color === "emerald" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          ) : (
            <span
              className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${ACCENT_DOT[color] || "bg-[#5B50F6]"}`}
            />
          )}
          <span>{String(it)}</span>
        </li>
      ))}
    </ul>
  );
};

const KeyValue = ({ obj }: { obj: any }) => {
  if (!obj || typeof obj !== "object") return null;
  const entries = Object.entries(obj);
  if (entries.length === 0) return null;
  return (
    <dl className="divide-y divide-[#EFEFF6]">
      {entries.map(([k, v]) => (
        <div key={k} className="grid gap-1.5 py-2.5 text-[13.5px] sm:grid-cols-3 sm:gap-4">
          <dt className="lz-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7B8194]">
            {k.replace(/_/g, " ")}
          </dt>
          <dd className="leading-relaxed text-[#0F111A] sm:col-span-2">
            {typeof v === "string" || typeof v === "number"
              ? String(v)
              : Array.isArray(v)
              ? v.join(", ")
              : JSON.stringify(v)}
          </dd>
        </div>
      ))}
    </dl>
  );
};

// Keep LZ_EASE imported cleanly for future animation extensions
void LZ_EASE;

export default DashboardNoAuth;
