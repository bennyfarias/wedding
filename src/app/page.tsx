import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import InteractiveEnvelope3D from "@/components/InteractiveEnvelope3D";
import Gallery3D from "@/components/Gallery3D";
import TimeCapsule from "@/components/TimeCapsule";
import PlaylistJukebox from "@/components/PlaylistJukebox";
import CoupleQuiz from "@/components/CoupleQuiz";
import DressCodePalette from "@/components/DressCodePalette";
import RsvpSection from "@/components/RsvpSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F6F3EC] text-[#181614]">
      <Navbar />
      <Hero3D />
      <InteractiveEnvelope3D />
      <Gallery3D />

      {/* Interactive Experiences Hub (Interactions 03, 04, 05) */}
      <section
        id="experiencias"
        className="py-28 md:py-36 px-6 bg-[#F6F3EC] border-b border-[#DFD7C8]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8A7355] mb-3">
              Participe da Nossa História
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1C2621]">
              Experiências para os Convidados
            </h2>
            <p className="mt-4 text-sm text-[#6A635A] leading-relaxed">
              Antes do grande dia, deixe sua marca na nossa cápsula do tempo,
              ajude a montar a trilha sonora da festa e teste o quanto conhece
              Benjamin &amp; Kimberly.
            </p>
          </div>

          <div className="space-y-10">
            <TimeCapsule />
            <PlaylistJukebox />
            <CoupleQuiz />
          </div>
        </div>
      </section>

      <DressCodePalette />
      <RsvpSection />
      <Footer />
    </main>
  );
}
