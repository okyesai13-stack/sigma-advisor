import { safeReturnPath } from "@/lib/collaboration";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import Seo from "@/components/Seo";
import { LandingBrandMark } from "@/components/landing/LandingBrandMark";
import { LZ_EASE, LZ_SPRING } from "@/components/landing/motionConfig";

type AuthMode = "login" | "signup";

const SAMPLE_TASKS = [
  {
    id: "PLZ-104",
    title: "Biometric login QA pass",
    status: "Blocked",
    cls: "border-rose-500/30 bg-rose-500/15 text-rose-200",
    dot: "bg-rose-400",
  },
  {
    id: "PLZ-108",
    title: "Offline sync retry queue",
    status: "At Risk",
    cls: "border-amber-500/30 bg-amber-500/15 text-amber-200",
    dot: "bg-amber-400",
  },
  {
    id: "PLZ-118",
    title: "Onboarding v2 telemetry",
    status: "On Track",
    cls: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
    dot: "bg-emerald-400",
  },
];

const AuthPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [mode, setMode] = useState<AuthMode>(
    new URLSearchParams(window.location.search).get("mode") === "signup" ? "signup" : "login",
  );
  const [recovery, setRecovery] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);

  useEffect(() => {
    if (user) checkExistingBusiness(user.id);
  }, [user]);

  const checkExistingBusiness = async (uid: string) => {
    const returnTo = new URLSearchParams(window.location.search).get("returnTo");
    if (returnTo) {
      navigate(safeReturnPath(returnTo), { replace: true });
      return;
    }

    try {
      const { data, error } = await supabase
        .from("business_store")
        .select("id")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) console.warn("business_store lookup", error);
      if (data?.id) navigate("/dashboard", { replace: true });
      else navigate("/setup", { replace: true });
    } catch (e) {
      console.warn("business_store lookup threw", e);
      navigate("/setup", { replace: true });
    }
  };

  const handleForgotPassword = async () => {
    if (!loginEmail) {
      toast({ title: "Enter your email", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setRecoverySent(true);
      toast({ title: "Reset email sent", description: "Check your inbox." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      if (error) throw error;
      toast({ title: "Welcome back" });
      setIsLoading(false);
      // Fire-and-forget routing so a slow DB lookup never traps the spinner
      if (data.user) {
        checkExistingBusiness(data.user.id).catch(() => navigate("/setup", { replace: true }));
      } else {
        navigate("/setup", { replace: true });
      }
    } catch (e: any) {
      toast({ title: "Sign-in failed", description: e.message, variant: "destructive" });
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupPassword.length < 6) {
      toast({
        title: "Password too short",
        description: "At least 6 characters.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: signupEmail,
        password: signupPassword,
        options: {
          data: { full_name: signupName },
          emailRedirectTo:
            window.location.origin +
            safeReturnPath(new URLSearchParams(window.location.search).get("returnTo")),
        },
      });
      if (error) throw error;
      toast({ title: "Account created", description: "Check your email or sign in directly." });
    } catch (e: any) {
      toast({ title: "Sign-up failed", description: e.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const inputBase =
    "h-11 w-full rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] pl-10 pr-4 text-[14px] text-[#0F111A] placeholder:text-[#989FB2] outline-none transition-all focus:border-[#5B50F6] focus:bg-white focus:ring-4 focus:ring-[#5B50F6]/10";

  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing min-h-screen">
        <Seo
          title="Sign In — Planz"
          description="Sign in or create your Planz account to plan projects and collaborate with your team."
          path="/auth"
          noindex
        />

        <main className="grid min-h-screen lg:grid-cols-[1.06fr_0.94fr]">
          {/* Left Dark Spotlight Brand Panel */}
          <section className="lz-dark-spotlight relative hidden flex-col justify-between overflow-hidden border-r border-white/10 p-10 text-white lg:flex xl:p-14">
            {/* Subtle top bar */}
            <div className="flex items-center justify-between">
              <Link to="/" className="transition-opacity hover:opacity-90">
                <LandingBrandMark size="md" dark />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12.5px] font-medium text-[#D7DCF0] transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Planz
              </Link>
            </div>

            {/* Center pitch + illustrative workspace preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: LZ_EASE }}
              className="mx-auto w-full max-w-lg py-10"
            >
              <span className="lz-mono inline-flex items-center gap-2 rounded-full border border-[#5B50F6]/35 bg-[#5B50F6]/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#C4BFFF]">
                <Sparkles className="h-3.5 w-3.5" />
                Your intelligent workspace
              </span>

              <h1 className="lz-display mt-5 text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-white xl:text-[44px]">
                Less scattered work.
                <br />
                More forward motion.
              </h1>
              <p className="mt-4 text-[15.5px] leading-relaxed text-[#A3AABF]">
                Plan projects, track milestones, and review evidence-backed Planz AI suggestions
                before every change.
              </p>

              {/* Dark glass illustrative workspace preview */}
              <div className="mt-9 rounded-2xl border border-white/10 bg-[#121521]/90 p-5 shadow-[0_28px_70px_rgba(0,0,0,0.45)] backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                  <div>
                    <p className="text-[13.5px] font-semibold text-white">Q3 Mobile App Launch</p>
                    <p className="lz-mono text-[11px] text-[#8E96B0]">
                      67% complete · Beta Freeze Jul 20
                    </p>
                  </div>
                  <span className="lz-mono rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-[#C4BFFF]">
                    Sample
                  </span>
                </div>

                <div className="mt-3.5 space-y-2">
                  {SAMPLE_TASKS.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[#F0F2FA]">{t.title}</p>
                        <p className="lz-mono text-[10.5px] text-[#7D85A2]">{t.id}</p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${t.cls}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#5B50F6]/30 bg-[#5B50F6]/10 px-3.5 py-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#A7A0FF]" />
                  <p className="text-[12.5px] leading-relaxed text-[#E3E1FF]">
                    <strong className="font-semibold text-white">Planz AI:</strong> PLZ-104 blocks
                    Beta Freeze. Ready to escalate and shift copy review by 2 days—awaiting your
                    approval.
                  </p>
                </div>
              </div>
              <p className="mt-3 text-center text-[11.5px] text-[#7D85A2]">
                Product illustration · Your workspace starts with your own projects
              </p>
            </motion.div>

            {/* Bottom trust row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-6 text-[12.5px] text-[#A3AABF]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Private role-based workspaces
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#9F98FF]" />
                100 welcome + 5 daily AI credits
              </span>
            </div>
          </section>

          {/* Right Light Auth Form Panel */}
          <section className="lz-hero-grid flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
            {/* Mobile top navigation */}
            <div className="flex items-center justify-between lg:hidden">
              <Link to="/">
                <LandingBrandMark size="sm" />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8F0] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#525866] shadow-[0_1px_2px_rgba(15,17,26,0.04)] hover:text-[#0F111A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Link>
            </div>
            <div className="hidden lg:block" aria-hidden="true" />

            {/* Centered Auth Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: LZ_EASE }}
              className="mx-auto my-8 w-full max-w-[440px]"
            >
              <div className="rounded-2xl border border-[#E8E8F0] bg-white p-6 shadow-[0_18px_50px_rgba(15,17,26,0.07)] sm:p-8">
                <p className="lz-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
                  Planz workspace
                </p>

                <h2 className="lz-display mt-2.5 text-[26px] font-bold leading-tight tracking-[-0.03em] text-[#0F111A] sm:text-[28px]">
                  {recovery
                    ? "Reset your password."
                    : mode === "signup"
                    ? "Create your account."
                    : "Welcome back."}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
                  {recovery
                    ? "We’ll email you a secure password reset link."
                    : mode === "signup"
                    ? "Start free with 100 welcome AI credits and 5 daily credits."
                    : "Sign in to pick up right where your team left off."}
                </p>

                <AnimatePresence mode="wait">
                  {recovery ? (
                    <motion.div
                      key="recovery"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: LZ_EASE }}
                      className="mt-6 space-y-4"
                    >
                      {recoverySent ? (
                        <div
                          role="status"
                          className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4"
                        >
                          <div className="flex items-center gap-2 text-emerald-700">
                            <CheckCircle2 className="h-4.5 w-4.5" />
                            <p className="text-[14px] font-semibold">Check your inbox</p>
                          </div>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-emerald-800/85">
                            If an account exists for this email, you’ll receive a password reset
                            link shortly.
                          </p>
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void handleForgotPassword();
                          }}
                          className="space-y-4"
                        >
                          <div className="space-y-1.5">
                            <label
                              htmlFor="recovery-email"
                              className="text-[13px] font-medium text-[#0F111A]"
                            >
                              Email address
                            </label>
                            <div className="relative">
                              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989FB2]" />
                              <input
                                id="recovery-email"
                                type="email"
                                autoComplete="email"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                required
                                placeholder="you@company.com"
                                className={inputBase}
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#5B50F6] px-4 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                            Send reset link
                          </button>
                        </form>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setRecovery(false);
                          setRecoverySent(false);
                        }}
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8E8F0] bg-white text-[13.5px] font-medium text-[#525866] transition-colors hover:bg-[#FAFAFC] hover:text-[#0F111A]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to sign in
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tabs"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: LZ_EASE }}
                      className="mt-6"
                    >
                      {/* Moving-pill Sign in / Create account switcher */}
                      <div
                        role="tablist"
                        aria-label="Authentication mode"
                        className="grid grid-cols-2 rounded-xl border border-[#E8E8F0] bg-[#FAFAFC] p-1"
                      >
                        {(
                          [
                            { id: "login", label: "Sign in" },
                            { id: "signup", label: "Create account" },
                          ] as const
                        ).map((tab) => {
                          const active = mode === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setMode(tab.id)}
                              className={`relative rounded-lg py-2 text-[13px] font-semibold transition-colors ${
                                active ? "text-[#0F111A]" : "text-[#525866] hover:text-[#0F111A]"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="authModeTab"
                                  transition={LZ_SPRING}
                                  className="absolute inset-0 rounded-lg bg-white shadow-[0_2px_8px_rgba(15,17,26,0.08)] ring-1 ring-inset ring-[#E8E8F0]"
                                />
                              )}
                              <span className="relative z-10">{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <AnimatePresence mode="wait">
                        {mode === "login" ? (
                          <motion.form
                            key="login-form"
                            onSubmit={handleLogin}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18, ease: LZ_EASE }}
                            className="mt-5 space-y-4"
                          >
                            <div className="space-y-1.5">
                              <label
                                htmlFor="le"
                                className="text-[13px] font-medium text-[#0F111A]"
                              >
                                Email address
                              </label>
                              <div className="relative">
                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989FB2]" />
                                <input
                                  id="le"
                                  autoComplete="email"
                                  type="email"
                                  value={loginEmail}
                                  onChange={(e) => setLoginEmail(e.target.value)}
                                  placeholder="you@company.com"
                                  required
                                  className={inputBase}
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <label
                                  htmlFor="lp"
                                  className="text-[13px] font-medium text-[#0F111A]"
                                >
                                  Password
                                </label>
                                <button
                                  type="button"
                                  onClick={() => setRecovery(true)}
                                  disabled={isLoading}
                                  className="text-[12px] font-medium text-[#5B50F6] hover:text-[#4A3FE3] hover:underline disabled:opacity-50"
                                >
                                  Forgot password?
                                </button>
                              </div>
                              <div className="relative">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989FB2]" />
                                <input
                                  id="lp"
                                  autoComplete="current-password"
                                  type={showLoginPw ? "text" : "password"}
                                  value={loginPassword}
                                  onChange={(e) => setLoginPassword(e.target.value)}
                                  placeholder="Enter your password"
                                  required
                                  className={`${inputBase} pr-10`}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowLoginPw((v) => !v)}
                                  aria-label={showLoginPw ? "Hide password" : "Show password"}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#989FB2] hover:text-[#525866]"
                                >
                                  {showLoginPw ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={isLoading}
                              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#5B50F6] px-4 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] hover:shadow-[0_10px_26px_rgba(91,80,246,0.34)] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  Sign in
                                  <ArrowRight className="h-4 w-4" />
                                </>
                              )}
                            </button>
                          </motion.form>
                        ) : (
                          <motion.form
                            key="signup-form"
                            onSubmit={handleSignup}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18, ease: LZ_EASE }}
                            className="mt-5 space-y-4"
                          >
                            <div className="space-y-1.5">
                              <label
                                htmlFor="sn"
                                className="text-[13px] font-medium text-[#0F111A]"
                              >
                                Full name
                              </label>
                              <div className="relative">
                                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989FB2]" />
                                <input
                                  id="sn"
                                  autoComplete="name"
                                  value={signupName}
                                  onChange={(e) => setSignupName(e.target.value)}
                                  placeholder="Your name"
                                  required
                                  className={inputBase}
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="se"
                                className="text-[13px] font-medium text-[#0F111A]"
                              >
                                Email address
                              </label>
                              <div className="relative">
                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989FB2]" />
                                <input
                                  id="se"
                                  autoComplete="email"
                                  type="email"
                                  value={signupEmail}
                                  onChange={(e) => setSignupEmail(e.target.value)}
                                  placeholder="you@company.com"
                                  required
                                  className={inputBase}
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="sp"
                                className="text-[13px] font-medium text-[#0F111A]"
                              >
                                Password
                              </label>
                              <div className="relative">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989FB2]" />
                                <input
                                  id="sp"
                                  autoComplete="new-password"
                                  type={showSignupPw ? "text" : "password"}
                                  value={signupPassword}
                                  onChange={(e) => setSignupPassword(e.target.value)}
                                  minLength={6}
                                  placeholder="At least 6 characters"
                                  required
                                  className={`${inputBase} pr-10`}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowSignupPw((v) => !v)}
                                  aria-label={showSignupPw ? "Hide password" : "Show password"}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#989FB2] hover:text-[#525866]"
                                >
                                  {showSignupPw ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={isLoading}
                              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#5B50F6] px-4 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(91,80,246,0.28)] transition-all hover:bg-[#4A3FE3] hover:shadow-[0_10px_26px_rgba(91,80,246,0.34)] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  Create free account
                                  <ArrowRight className="h-4 w-4" />
                                </>
                              )}
                            </button>
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-6 border-t border-[#EFEFF6] pt-4 text-center text-[12px] text-[#7B8194]">
                  By continuing, you agree to our{" "}
                  <Link to="/terms" className="font-medium text-[#525866] hover:text-[#5B50F6] hover:underline">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="font-medium text-[#525866] hover:text-[#5B50F6] hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </div>
              </div>

              <p className="mt-4 flex items-center justify-center gap-2 text-[12px] text-[#7B8194] lg:hidden">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Private workspaces · No credit card required
              </p>
            </motion.div>

            {/* Footer copyright */}
            <div className="text-center text-[12px] text-[#7B8194]">
              © 2026 Planz · Human-in-the-loop AI Project Management
            </div>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
};

export default AuthPage;
