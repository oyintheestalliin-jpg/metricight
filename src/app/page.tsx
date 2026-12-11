import { BentoGrid } from "@/components/sections/BentoGrid";
import { CTA } from "@/components/sections/CTA";
import { FAQSection } from "@/components/sections/FAQSection";
import { Features } from "@/components/sections/Features";
import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { TechnicalSection } from "@/components/sections/TechnicalSection";
import { UseCasesSection } from "@/components/sections/UseCasesSection";
import { WorkflowStrip } from "@/components/sections/WorkflowStrip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkflowStrip />
      <Problem />
      <Features />
      <ProductShowcase />
      <TechnicalSection />
      <BentoGrid />
      <UseCasesSection />
      <FAQSection />
      <CTA />
    </>
  );
}
