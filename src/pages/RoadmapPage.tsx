import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, Check, Loader2, Map, Plus, RefreshCw, Trash2, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import Seo from "@/components/Seo";
import { cn } from "@/lib/utils";
import { creditAwareError, notifyCreditsChanged } from "@/lib/credits";
import { currentPhaseId, progress, type Phase } from "@/lib/roadmap";
import { LZ_EASE } from "@/components/landing/motionConfig";

const uid = () => crypto.randomUUID();

const RoadmapPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [weeks, setWeeks] = useState(12);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const loaded = useRef(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [{ data: b }, { data: r }] = await Promise.all([
        supabase.from("business_store").select("business_name").eq("id", id).maybeSingle(),
        (supabase.from as any)("startup_roadmap").select("*").eq("business_id", id).maybeSingle(),
      ]);
      setName(b?.business_name || "");
      if (r) {
        setPhases(r.phases || []);
        setGoal(r.goal || "");
      }
      setLoading(false);
      setTimeout(() => (loaded.current = true), 0);
    })();
  }, [id]);

  useEffect(() => {
    if (!loaded.current || !id || !phases.length) return;
    const t = setTimeout(() => {
      (supabase.from as any)("startup_roadmap")
        .upsert({ business_id: id, goal, phases }, { onConflict: "business_id" })
        .then(({ error }: any) => {
          if (error)
            toast({ title: "Couldn't save roadmap", description: error.message, variant: "destructive" });
        });
    }, 600);
    return () => clearTimeout(t);
  }, [phases, goal, id, toast]);

  const build = async () => {
    if (!id || building) return;
    if (
      phases.length &&
      !confirm("Building a new roadmap replaces the current one and its ticks. Continue?")
    )
      return;
    setBuilding(true);
    const { data, error } = await supabase.functions.invoke("startup-roadmap", {
      body: { business_id: id, goal, weeks },
    });
    setBuilding(false);
    notifyCreditsChanged();
    if (error || data?.error)
      return toast(creditAwareError(error || { message: data.error }, "Couldn't build roadmap"));
    loaded.current = false;
    setPhases(data.phases || []);
    setTimeout(() => (loaded.current = true), 0);
    toast({ title: "Roadmap ready", description: `${data.phases?.length || 0} phases planned.` });
  };

  const edit = (pid: string, fn: (p: Phase) => Phase) =>
    setPhases((ps) => ps.map((p) => (p.id === pid ? fn(p) : p)));
  const addMilestone = (pid: string) => {
    const text = (drafts[pid] || "").trim();
    if (!text) return;
    edit(pid, (p) => ({
      ...p,
      milestones: [...p.milestones, { id: uid(), text: text.slice(0, 200), done: false }],
    }));
    setDrafts((d) => ({ ...d, [pid]: "" }));
  };

  const pct = progress(phases);
  const current = currentPhaseId(phases);

  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing min-h-full pb-16">
        <Seo
          title={`Roadmap — ${name || "Planz"}`}
          description="Startup execution roadmap."
          path={`/roadmap/${id}`}
          noindex
        />

        <header className="lz-hero-grid border-b border-[#E8E8F0] px-5 py-8 md:px-10">
          <div className="mx-auto max-w-4xl">
            <button
              type="button"
              onClick={() => navigate("/workspace")}
              className="mb-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-medium text-[#525866] hover:bg-white hover:text-[#0F111A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Workspace
            </button>
            <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
              Startup roadmap
            </p>
            <h1 className="lz-display mt-2 text-[30px] font-bold text-[#0F111A] md:text-[36px]">
              {name || "Your startup"}
            </h1>
            <p className="mt-2 max-w-2xl text-[14.5px] text-[#525866]">
              A week-by-week plan from idea to launch, built from your agent results and stress
              test.
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-4xl space-y-6 px-5 pt-8 md:px-10">
          <div className="space-y-4 rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)] sm:p-6">
            <div>
              <label className="text-[13px] font-semibold text-[#0F111A]" htmlFor="goal">
                What do you want to reach?
              </label>
              <input
                id="goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. 100 paying customers and a seed round"
                maxLength={300}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] px-3.5 text-[14px] text-[#0F111A] placeholder:text-[#989FB2] outline-none transition-all focus:border-[#5B50F6] focus:bg-white focus:ring-4 focus:ring-[#5B50F6]/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="lz-mono mr-1 text-[11.5px] font-medium text-[#7B8194]">
                Timeline:
              </span>
              {[8, 12, 24].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeeks(w)}
                  className={`lz-mono h-9 rounded-lg border px-3 text-[12px] font-semibold transition-all ${
                    weeks === w
                      ? "border-[#5B50F6] bg-[#F2F1FF] text-[#4A3FE3]"
                      : "border-[#E8E8F0] bg-[#FAFAFC] text-[#525866] hover:border-[#5B50F6]/40"
                  }`}
                >
                  {w}w
                </button>
              ))}
              <button
                type="button"
                onClick={build}
                disabled={building || loading}
                className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl bg-[#5B50F6] px-4 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] disabled:opacity-55"
              >
                {building ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : phases.length ? (
                  <RefreshCw className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {phases.length ? "Rebuild roadmap" : "Build my roadmap"} · 3 credits
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid h-32 place-items-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#5B50F6]" />
            </div>
          ) : !phases.length ? (
            <div className="rounded-2xl border border-dashed border-[#D4D4E4] bg-white p-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F2F1FF] text-[#5B50F6]">
                <Map className="h-6 w-6" />
              </span>
              <p className="lz-display mt-4 text-[19px] font-bold text-[#0F111A]">No roadmap yet</p>
              <p className="mt-1.5 text-[14px] text-[#525866]">
                Set your goal above and click <strong>Build my roadmap</strong>.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2.5 rounded-2xl border border-[#E8E8F0] bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)]">
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="font-semibold text-[#0F111A]">Overall progress</span>
                  <span className="lz-mono font-semibold text-[#5B50F6]">{pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#EFEFF6]">
                  <motion.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-[#5B50F6] to-emerald-500"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: pct / 100 }}
                    transition={{ duration: 0.45, ease: LZ_EASE }}
                  />
                </div>
              </div>

              {/* Connected Timeline Rail */}
              <ol className="relative space-y-4 pl-10">
                <div
                  aria-hidden="true"
                  className="absolute bottom-5 left-[15px] top-5 w-[2px] rounded-full bg-gradient-to-b from-[#5B50F6] via-[#7A71FF]/60 to-[#E8E8F0]"
                />
                {phases.map((p, i) => {
                  const done = p.milestones.length > 0 && p.milestones.every((m) => m.done);
                  const isCurrent = p.id === current;
                  return (
                    <li
                      key={p.id}
                      className={cn(
                        "relative space-y-3.5 rounded-2xl border bg-white p-5 shadow-[0_2px_10px_rgba(15,17,26,0.03)] transition-all sm:p-6",
                        isCurrent
                          ? "border-[#5B50F6]/50 bg-[#FAFAFF] shadow-[0_12px_32px_rgba(91,80,246,0.09)]"
                          : "border-[#E8E8F0]",
                      )}
                    >
                      <span
                        className={cn(
                          "lz-mono absolute -left-[35px] top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10.5px] font-semibold",
                          done
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : isCurrent
                            ? "border-[#5B50F6] bg-[#5B50F6] text-white shadow-[0_0_0_4px_rgba(91,80,246,0.16)]"
                            : "border-[#D4D4E4] bg-white text-[#525866]",
                        )}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                      </span>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="lz-display text-[18px] font-bold text-[#0F111A]">
                          {p.title}
                        </h2>
                        <div className="flex items-center gap-2">
                          <span className="lz-mono text-[11.5px] text-[#7B8194]">{p.weeks}</span>
                          {isCurrent && (
                            <span className="lz-mono rounded-full bg-[#F2F1FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#5B50F6]">
                              Current
                            </span>
                          )}
                        </div>
                      </div>
                      {p.goal && <p className="text-[13.5px] text-[#525866]">{p.goal}</p>}

                      <ul className="space-y-2.5 pt-1">
                        {p.milestones.map((m) => (
                          <li key={m.id} className="group flex items-start gap-2.5 text-[13.5px]">
                            <Checkbox
                              className="mt-0.5 border-[#C8C8DA] data-[state=checked]:border-[#5B50F6] data-[state=checked]:bg-[#5B50F6]"
                              checked={m.done}
                              aria-label={m.text}
                              onCheckedChange={(v) =>
                                edit(p.id, (x) => ({
                                  ...x,
                                  milestones: x.milestones.map((y) =>
                                    y.id === m.id ? { ...y, done: !!v } : y,
                                  ),
                                }))
                              }
                            />
                            <span
                              className={cn(
                                "flex-1 leading-snug text-[#0F111A]",
                                m.done && "text-[#7B8194] line-through",
                              )}
                            >
                              {m.text}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove milestone"
                              className="opacity-0 transition-opacity group-hover:opacity-100"
                              onClick={() =>
                                edit(p.id, (x) => ({
                                  ...x,
                                  milestones: x.milestones.filter((y) => y.id !== m.id),
                                }))
                              }
                            >
                              <Trash2 className="h-3.5 w-3.5 text-[#7B8194] hover:text-rose-600" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      <form
                        className="flex gap-2 pt-1"
                        onSubmit={(e) => {
                          e.preventDefault();
                          addMilestone(p.id);
                        }}
                      >
                        <input
                          value={drafts[p.id] || ""}
                          onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                          placeholder="Add a milestone"
                          className="h-9 flex-1 rounded-lg border border-[#E8E8F0] bg-[#FAFAFC] px-3 text-[13px] text-[#0F111A] placeholder:text-[#989FB2] outline-none focus:border-[#5B50F6] focus:bg-white"
                        />
                        <button
                          type="submit"
                          aria-label="Add milestone"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8F0] bg-white text-[#525866] hover:border-[#5B50F6]/40 hover:text-[#5B50F6]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </form>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  );
};

export default RoadmapPage;
