import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import AmbientPetalsCanvas from "@/components/AmbientPetalsCanvas";
import FirebaseAnalyticsInit from "@/components/FirebaseAnalyticsInit";
import SmoothReveal from "@/components/SmoothReveal";
import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import WeddingRings3D from "@/components/WeddingRings3D";
import ScriptureSection from "@/components/ScriptureSection";
import InteractiveEnvelope3D from "@/components/InteractiveEnvelope3D";
import Gallery3D from "@/components/Gallery3D";
import TimeCapsule from "@/components/TimeCapsule";
import PlaylistJukebox from "@/components/PlaylistJukebox";
import CoupleQuiz from "@/components/CoupleQuiz";
import DressCodePalette from "@/components/DressCodePalette";
import RsvpSection from "@/components/RsvpSection";
import Footer from "@/components/Footer";
import { LemonBranchIllustration } from "@/components/SicilianLemonArt";

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <main className="relative min-h-screen bg-[#FDFBF2] text-[#1C2119]">
        <FirebaseAnalyticsInit />
        <AmbientPetalsCanvas />
        <Navbar />
        <Hero3D />
        <WeddingRings3D />
        <ScriptureSection />
        <InteractiveEnvelope3D />
        <Gallery3D />

        {/* Interactive Experiences Hub (Interactions 03, 04, 05) */}
        <section
          id="experiencias"
          className="relative py-24 md:py-36 px-5 sm:px-6 bg-[#FDFBF2] border-b border-[#E8DFBE] overflow-hidden"
        >
          {/* Decorative Sicilian lemon branch on top right */}
          <div className="pointer-events-none absolute top-8 -right-8 opacity-55 hidden lg:block">
            <LemonBranchIllustration className="w-56 h-auto" flip />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto">
            <SmoothReveal className="max-w-2xl mb-14">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9A7B16] mb-3">
                Participe da Nossa História
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1D3224]">
                Experiências para os Convidados
              </h2>
              <p className="mt-4 text-sm text-[#5E5C4E] leading-relaxed">
                Antes do grande dia, deixe sua marca na nossa cápsula do tempo,
                ajude a montar a trilha sonora da festa e teste o quanto conhece
                Benjamin &amp; Kimberly.
              </p>
            </SmoothReveal>

            <div className="space-y-10">
              <SmoothReveal>
                <TimeCapsule />
              </SmoothReveal>
              <SmoothReveal delay={0.05}>
                <PlaylistJukebox />
              </SmoothReveal>
              <SmoothReveal delay={0.08}>
                <CoupleQuiz />
              </SmoothReveal>
            </div>
          </div>
        </section>

        <SmoothReveal>
          <DressCodePalette />
        </SmoothReveal>
        <SmoothReveal>
          <RsvpSection />
        </SmoothReveal>
        <Footer />
      </main>
    </SmoothScrollProvider>
  );
}
