import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Seo from "@/components/Seo";
import { LandingBrandMark } from "@/components/landing/LandingBrandMark";

export default function PrivacyPage() {
  return (
    <div className="planz-landing min-h-screen">
      <Seo
        title="Privacy Policy — Planz"
        description="How Planz handles workspace data, authentication, AI requests, and private files."
        path="/privacy"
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
          Privacy Policy
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-[#525866]">
          This Privacy Policy explains how Planz collects, protects, and uses information when you
          visit our website or use a Planz project management workspace.
        </p>

        <div className="mt-10 space-y-8 text-[15px] leading-[1.7] text-[#3A4050]">
          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              1. Information you provide
            </h2>
            <p className="mt-2">
              When you create an account, Planz stores your account identifier, email address,
              display name, and any projects, tasks, milestones, comments, or files you choose to
              upload to your workspace.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              2. Workspace isolation &amp; private files
            </h2>
            <p className="mt-2">
              Execution workspaces use role-based membership controls so only authorized team
              members can read or update project records. Uploaded files are stored in private
              buckets with authorized access paths. Owner-only business strategy records remain
              separate from shared team execution projects.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              3. Planz AI &amp; review-before-action
            </h2>
            <p className="mt-2">
              When you run a Planz AI request, only the authorized context needed for that query is
              processed to generate recommendations. Consequential workspace edits require your
              explicit approval before any record is modified.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">
              4. Credits &amp; account security
            </h2>
            <p className="mt-2">
              AI credit balances and billing status are tracked server-side. Team invitations use
              hashed tokens that expire after seven days and require matching confirmed-email
              acceptance.
            </p>
          </section>

          <section>
            <h2 className="lz-display text-[20px] font-bold text-[#0F111A]">5. Your choices</h2>
            <p className="mt-2">
              You can update your profile, notification preferences, or export authorized project
              reports at any time inside your workspace settings. To request account deletion, sign
              in and contact support through your workspace Help screen.
            </p>
          </section>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E8F0] pt-6 text-[13px] text-[#7B8194]">
          <span>© 2026 Planz</span>
          <Link to="/terms" className="font-medium text-[#5B50F6] hover:underline">
            View Terms of Service →
          </Link>
        </div>
      </main>
    </div>
  );
}
