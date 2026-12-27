import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Seo from "@/components/Seo";
import { LandingBrandMark } from "@/components/landing/LandingBrandMark";

export default function TermsPage() {
  return (
    <div className="planz-landing min-h-screen">
      <Seo
        title="Terms of Service — Planz"
        description="Terms governing your use of the Planz project management platform and AI credits."
        path="/terms"
      />
      <header className="sticky top-0 z-40 border-b border-[#E8E8F0] bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link to="/">
            <LandingBrandMark size="sm" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#525866] hover:text-[#0F111A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="lz-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5B50F6]">
          Legal · Updated December 2026
        </p>
        <h1 className="lz-display mt-3 text-[34px] font-bold text-[#0F111A] sm:text-[42px]">
          Terms of Service
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-[#525866]">
          By accessing or using Planz, you agree to these Terms of Service. Please read them
          carefully before creating a workspace or inviting collaborators.
        </p>

        <div className="mt-10 space-y-8 text-[15px] leading-[1.7] text-[#3A4050]">
          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              1. Accounts &amp; workspaces
            </h2>
            <p className="mt-2">
              You are responsible for safeguarding your sign-in credentials and managing member
              roles within workspaces you own or administer. Workspace owners control project access,
              milestones, and team invitations.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              2. AI-assisted recommendations
            </h2>
            <p className="mt-2">
              Planz AI provides planning, risk, workload, and reporting recommendations based on
              available workspace records. AI outputs are advisory and should be reviewed by you
              before approval.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              3. Plans, credits &amp; early access
            </h2>
            <p className="mt-2">
              New accounts receive welcome credits and a recurring daily AI credit allowance. Pro
              plans may be activated via waitlist onboarding or valid coupon codes during early
              access. Credits are debited server-side in order of daily, monthly, welcome, and
              top-up balances.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              4. Acceptable use
            </h2>
            <p className="mt-2">
              You agree not to misuse the platform, attempt unauthorized access to other workspaces,
              circumvent credit controls, or upload unlawful content.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              5. Changes to these terms
            </h2>
            <p className="mt-2">
              We may update these terms as Planz evolves. Material changes will be reflected on this
              page with an updated effective date.
            </p>
          </section>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E8F0] pt-6 text-[13px] text-[#7B8194]">
          <span>© 2026 Planz</span>
          <Link to="/privacy" className="font-medium text-[#5B50F6] hover:underline">
            View Privacy Policy →
          </Link>
        </div>
      </main>
    </div>
  );
}
