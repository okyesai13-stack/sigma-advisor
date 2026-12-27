import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { Plus, LayoutGrid, Loader2, ArrowRight, ShieldAlert, Map, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Seo from "@/components/Seo";
import { LZ_VIEWPORT, lzReveal } from "@/components/landing/motionConfig";

const TABLES = [
  "market_research_result",
  "competitor_analysis_result",
  "business_plan_result",
  "financial_model_result",
  "marketing_strategy_result",
  "ai_operations_result",
] as const;

interface Row {
  id: string;
  business_name: string;
  pitch: string;
  stage: string;
  industry: string | null;
  created_at: string;
  done: number;
  hasCanvas: boolean;
}

const WorkspacePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: biz } = await supabase
        .from("business_store")
        .select("id, business_name, pitch, stage, industry, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      const ids = (biz || []).map((b) => b.id);
      const counts: Record<string, number> = {};
      let canvasIds = new Set<string>();
      if (ids.length) {
        const res = await Promise.all(
          TABLES.map((t) => supabase.from(t).select("business_id").in("business_id", ids)),
        );
        res.forEach((r) =>
          new Set((r.data || []).map((x: any) => x.business_id)).forEach((id) => {
            counts[id] = (counts[id] || 0) + 1;
          }),
        );
        const { data: c } = await supabase
          .from("lean_canvas")
          .select("business_id")
          .in("business_id", ids);
        canvasIds = new Set((c || []).map((x) => x.business_id));
      }
      setRows((biz || []).map((b) => ({ ...b, done: counts[b.id] || 0, hasCanvas: canvasIds.has(b.id) })));
      setLoading(false);
    })();
  }, [user]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing min-h-full">
        <Seo
          title="Workspace — Planz"
          description="All your business analyses and Lean Canvas boards."
          path="/workspace"
          noindex
        />
        <header className="lz-hero-grid border-b border-[#E8E8F0] px-5 py-8 md:px-10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4">
            <div>
              <span className="lz-mono inline-flex items-center gap-1.5 rounded-full border border-[#5B50F6]/20 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A3FE3]">
                <Sparkles className="h-3 w-3" />
                Analyses &amp; whiteboards
              </span>
              <h1 className="lz-display mt-3.5 text-[30px] font-bold leading-tight text-[#0F111A] md:text-[36px]">
                All analyses
              </h1>
              <p className="mt-2 max-w-2xl text-[14.5px] text-[#525866]">
                Open any brief to work on its Lean Canvas, run an investor stress test, or build a
                startup roadmap.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/setup")}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#5B50F6] px-4 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3]"
            >
              <Plus className="h-4 w-4" /> New brief
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
          {loading ? (
            <div className="grid h-44 place-items-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#5B50F6]" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={() => navigate("/setup")}
                className="group flex min-h-[205px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#D4D4E4] bg-white/70 p-6 text-[#525866] transition-all hover:border-[#5B50F6] hover:bg-[#FAFAFF] hover:text-[#5B50F6]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F2F1FF] text-[#5B50F6] transition-transform group-hover:scale-105">
                  <Plus className="h-5 w-5" />
                </span>
                <span className="text-[14px] font-semibold">New brief</span>
                <span className="text-[12px] text-[#7B8194]">Launch a 6-agent analysis</span>
              </button>

              {rows.map((r) => {
                const pct = Math.round((r.done / 6) * 100);
                const complete = r.done === 6;
                return (
                  <motion.button
                    key={r.id}
                    type="button"
                    variants={lzReveal}
                    initial="hidden"
                    whileInView="visible"
                    viewport={LZ_VIEWPORT}
                    onClick={() => navigate(`/workspace/${r.id}`)}
                    className="group flex min-h-[205px] flex-col rounded-2xl border border-[#E8E8F0] bg-white p-5 text-left shadow-[0_2px_10px_rgba(15,17,26,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#5B50F6]/45 hover:shadow-[0_14px_32px_rgba(91,80,246,0.09)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="lz-mono rounded-full border border-[#E8E8F0] bg-[#FAFAFC] px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#525866]">
                        {r.stage}
                      </span>
                      <span className="lz-mono text-[11px] text-[#7B8194]">
                        {new Date(r.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="lz-display mt-3 text-[18px] font-bold text-[#0F111A] transition-colors group-hover:text-[#5B50F6]">
                      {r.business_name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#525866]">
                      {r.pitch}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                        <span className="truncate text-[#7B8194]">{r.industry || "General"}</span>
                        <span
                          className={`lz-mono font-medium ${
                            complete ? "text-emerald-600" : "text-[#5B50F6]"
                          }`}
                        >
                          {r.done}/6 agents
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#EFEFF6]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            complete ? "bg-emerald-500" : "bg-[#5B50F6]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EFEFF6] pt-3 text-[12px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#5B50F6]">
                          <LayoutGrid className="h-3.5 w-3.5" />
                          {r.hasCanvas ? "Open canvas" : "Start canvas"}
                          <ArrowRight className="h-3 w-3" />
                        </span>
                        <span className="ml-auto flex items-center gap-2.5">
                          <span
                            role="link"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/stress-test/${r.id}`);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.stopPropagation();
                                navigate(`/stress-test/${r.id}`);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[#525866] hover:text-rose-600"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Stress
                          </span>
                          <span
                            role="link"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/roadmap/${r.id}`);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.stopPropagation();
                                navigate(`/roadmap/${r.id}`);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[#525866] hover:text-[#5B50F6]"
                          >
                            <Map className="h-3.5 w-3.5" />
                            Roadmap
                          </span>
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
};

export default WorkspacePage;
