import { MotionConfig } from "framer-motion";
import Seo from "@/components/Seo";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeatureShowcase } from "@/components/landing/FeatureShowcase";
import { AiSandboxSection } from "@/components/landing/AiSandboxSection";
import { WorkflowRail } from "@/components/landing/WorkflowRail";
import { BentoCapabilities } from "@/components/landing/BentoCapabilities";
import { PricingAndFaq } from "@/components/landing/PricingAndFaq";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function LandingNoAuth() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="planz-landing min-h-screen">
        <Seo
          title="Planz — AI-powered Project Management"
          description="Plan projects, manage tasks, collaborate with your team, and review evidence-backed Planz AI recommendations before every change."
          path="/"
        />
        <LandingNavbar />
        <main>
          <HeroSection />
          <FeatureShowcase />
          <AiSandboxSection />
          <WorkflowRail />
          <BentoCapabilities />
          <PricingAndFaq />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
