import { Navbar } from "@/components/layout/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { CTASection } from "@/components/landing/cta-section";
import { Footer } from "@/components/navigation/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar variant="landing" />
      <main className="pt-0">
        <HeroSection />
        <section id="features" className="scroll-mt-32 pt-8">
          <FeaturesSection />
        </section>
        <section id="how-it-works" className="scroll-mt-32 pt-8">
          <HowItWorks />
        </section>
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}