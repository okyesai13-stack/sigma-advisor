import { useEffect, useState } from "react";
import { notifyCreditsChanged, OUT_OF_CREDITS } from "@/lib/credits";
import { useNavigate, useParams } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import {
  Loader2,
  ShieldAlert,
  RefreshCw,
  ArrowLeft,
  Skull,
  Eye,
  Send,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Seo from "@/components/Seo";
import { cn } from "@/lib/utils";
import { riskLevel, scoreChange, type StressRisk, type KillerRisk } from "@/lib/stressTest";
import { LZ_EASE } from "@/components/landing/motionConfig";

interface Test {
  id: string;
  score: number;
  verdict: string;
  reason: string;
  risks: StressRisk[];
  killers: KillerRisk[];
  blind_spots: string[];
  created_at: string;
}

const levelCls = {
  red: "border-rose-200 bg-rose-50 text-rose-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  green: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const StressTestPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [sent, setSent] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [{ data: b }, { data: t }] = await Promise.all([
        supabase.from("business_store").select("business_name").eq("id", id).maybeSingle(),
        supabase
          .from("idea_stress_test" as any)
          .select("*")
          .eq("business_id", id)
          .order("created_at", { ascending: false })
          .limit(2),
      ]);
      setName(b?.business_name || "");
      setTests((t as any) || []);
      setLoading(false);
    })();
  }, [id]);

  const run = async () => {
    if (!id || running) return;
    setRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("stress-test", {
        body: { business_id: id },
      });
      if (error || data?.error) {
        let msg = data?.error;
        try {
          msg = msg || (await (error as any)?.context?.json())?.error;
        } catch {
          /* ignore */
        }
        throw new Error(msg || "Stress test failed");
      }
      setTests((p) => [data, ...p].slice(0, 2));
    } catch (e) {
      if (e instanceof Error && e.message.includes("insufficient_credits")) {
        toast({ ...OUT_OF_CREDITS, variant: "destructive" });
        return;
      }
      toast({
        title: "Stress test failed",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    } finally {
      setRunning(false);
      notifyCreditsChanged();
    }
  };

  const sendToBoard = async (r: StressRisk) => {
    if (!id) return;
    const { data } = await supabase
      .from("lean_canvas")
      .select("boxes")
      .eq("business_id", id)
      .maybeSingle();
    const boxes: any = data?.boxes || {};
    const board = boxes.__board || {};
    const tasks = Array.isArray(board.tasks) ? board.tasks : [];
    const next = {
      ...boxes,
      __board: {
        ...board,
        tasks: [
          ...tasks,
          { id: crypto.randomUUID(), text: `${r.area}: ${r.fix}`.slice(0, 200), owner: "", due: "", status: "todo" },
        ],
      },
    };
    const { error } = await supabase
      .from("lean_canvas")
      .upsert({ business_id: id, boxes: next }, { onConflict: "business_id" });
    if (error) {
      toast({ title: "Couldn't add task", variant: "destructive" });
      return;
    }
    setSent((s) => new Set(s).add(r.area));
    toast({ title: "Added to your board's action tracker" });
  };

  const cur = tests[0];
  const delta = cur ? scoreChange(cur.score, tests[1]?.score) : null;
  const ringCircumference = 2 * Math.PI * 46;

  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing min-h-full pb-16">
        <Seo
          title="Idea Stress Test — Planz"
          description="AI investor stress test of your startup idea."
          path={`/stress-test/${id}`}
          noindex
        />
        <header className="lz-hero-grid border-b border-[#E8E8F0] px-5 py-8 md:px-10">
          <div className="mx-auto max-w-5xl">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-medium text-[#525866] hover:bg-white hover:text-[#0F111A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
                  Idea stress test
                </p>
                <h1 className="lz-display mt-2 text-[30px] font-bold text-[#0F111A] md:text-[36px]">
                  {name || "Your idea"}
                </h1>
                <p className="mt-2 max-w-2xl text-[14.5px] text-[#525866]">
                  A tough investor reads all your agent results and your board, then pinpoints where
                  this idea could fail.
                </p>
              </div>
              <button
                type="button"
                onClick={run}
                disabled={running || loading}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#5B50F6] px-4 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] disabled:opacity-55"
              >
                {running ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : cur ? (
                  <RefreshCw className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
                {running ? "Testing…" : cur ? "Re-test" : "Run stress test"}
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 pt-8 md:px-10">
          {loading ? (
            <div className="grid h-44 place-items-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#5B50F6]" />
            </div>
          ) : !cur ? (
            <div className="rounded-2xl border border-dashed border-[#D4D4E4] bg-white p-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F2F1FF] text-[#5B50F6]">
                <ShieldAlert className="h-6 w-6" />
              </span>
              <p className="lz-display mt-4 text-[20px] font-bold text-[#0F111A]">
                No stress test yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-[14px] text-[#525866]">
                Run it to get your survival score, killer risks, and a prioritized fix plan. Takes
                about 20 seconds.
              </p>
            </div>
          ) : (
            <div className="space-y-9">
              {/* Dark Spotlight Survival Score Card */}
              <section className="lz-dark-spotlight grid items-center gap-6 rounded-2xl border border-white/10 p-6 text-white shadow-[0_24px_60px_rgba(11,13,20,0.18)] sm:p-8 md:grid-cols-[190px_1fr]">
                <div className="flex flex-col items-center">
                  <div className="relative h-28 w-28">
                    <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
                      <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                      <motion.circle
                        cx="55"
                        cy="55"
                        r="46"
                        fill="none"
                        stroke="#7A71FF"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        initial={{ strokeDashoffset: ringCircumference }}
                        animate={{
                          strokeDashoffset:
                            ringCircumference * (1 - Math.max(0, Math.min(100, cur.score)) / 100),
                        }}
                        transition={{ duration: 0.8, ease: LZ_EASE }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="lz-display text-[32px] font-bold leading-none text-white">
                        {cur.score}
                      </span>
                      <span className="lz-mono mt-0.5 text-[10px] text-[#A3AABF]">/ 100</span>
                    </div>
                  </div>
                  <p className="mt-2.5 text-[13.5px] font-semibold text-white">{cur.verdict}</p>
                  {delta !== null && delta !== 0 && (
                    <span
                      className={cn(
                        "lz-mono mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px]",
                        delta > 0
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300",
                      )}
                    >
                      {delta > 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {delta > 0 ? "+" : ""}
                      {delta} since last test
                    </span>
                  )}
                </div>
                <div>
                  <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8B2FF]">
                    Investor verdict
                  </p>
                  <p className="mt-2.5 text-[15.5px] leading-relaxed text-[#E5E8F5]">
                    {cur.reason}
                  </p>
                  <p className="lz-mono mt-4 text-[11px] text-[#8E96B0]">
                    Tested {new Date(cur.created_at).toLocaleString()}
                  </p>
                </div>
              </section>

              <section>
                <p className="lz-mono mb-3.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-600">
                  <Skull className="h-3.5 w-3.5" /> Killer risks
                </p>
                <div className="grid gap-3.5 md:grid-cols-3">
                  {cur.killers.map((k, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                    >
                      <p className="lz-display text-[16px] font-bold text-[#0F111A]">{k.risk}</p>
                      <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#525866]">
                        <span className="font-semibold text-amber-700">Warning sign:</span>{" "}
                        {k.warning_sign}
                      </p>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-[#525866]">
                        <span className="font-semibold text-[#5B50F6]">Test this week:</span>{" "}
                        {k.test}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <p className="lz-mono mb-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7B8194]">
                  8 risk areas &amp; fix plan
                </p>
                <div className="grid gap-3.5 md:grid-cols-2">
                  {cur.risks.map((r) => {
                    const lv = riskLevel(r.score);
                    return (
                      <div
                        key={r.area}
                        className="rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="lz-display text-[16px] font-bold text-[#0F111A]">
                            {r.area}
                          </p>
                          <span
                            className={cn(
                              "lz-mono rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                              levelCls[lv],
                            )}
                          >
                            {r.score}/10
                          </span>
                        </div>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#525866]">{r.why}</p>
                        <p className="mt-2 text-[13px] italic text-[#3A4050]">“{r.question}”</p>
                        {lv !== "green" && (
                          <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-[#5B50F6]/20 bg-[#F6F5FF] p-3">
                            <p className="text-[12.5px] text-[#2F2A6B]">
                              <span className="font-semibold text-[#5B50F6]">Fix: </span>
                              {r.fix}
                            </p>
                            <button
                              type="button"
                              disabled={sent.has(r.area)}
                              onClick={() => sendToBoard(r)}
                              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-[#5B50F6]/30 bg-white px-2.5 text-[11.5px] font-semibold text-[#4A3FE3] hover:bg-[#5B50F6] hover:text-white disabled:opacity-55"
                            >
                              <Send className="h-3 w-3" />
                              {sent.has(r.area) ? "Sent" : "Send to board"}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {cur.blind_spots.length > 0 && (
                <section>
                  <p className="lz-mono mb-3.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-700">
                    <Eye className="h-3.5 w-3.5" /> Blind spots
                  </p>
                  <ul className="space-y-2">
                    {cur.blind_spots.map((b, i) => (
                      <li
                        key={i}
                        className="rounded-xl border border-amber-200/80 bg-amber-50/50 px-4 py-3 text-[13.5px] text-[#0F111A]"
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
};

export default StressTestPage;
