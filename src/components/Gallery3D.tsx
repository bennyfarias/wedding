"use client";

import { useState } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Layers,
  LayoutGrid,
} from "lucide-react";
import { WEDDING_PHOTOS, type WeddingPhoto } from "@/lib/photos";
import SmoothReveal from "./SmoothReveal";
import { LemonBranchIllustration } from "./SicilianLemonArt";

const FILTERS: { key: "all" | WeddingPhoto["chapter"]; label: string }[] = [
  { key: "all", label: "Ensaio Completo" },
  { key: "lago", label: "O Lago" },
  { key: "cabana", label: "A Cabana" },
  { key: "campo", label: "O Campo" },
];

function PhotoCard3D({
  photo,
  onSelect,
}: {
  photo: WeddingPhoto;
  onSelect: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 10 });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="perspective-1200"
    >
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        onClick={onSelect}
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: "spring", stiffness: 160, damping: 22 }}
        className="group relative bg-[#FFFEFA] p-3 pb-5 border border-[#E8DFBE] shadow-sm hover:shadow-2xl transition-shadow cursor-pointer preserve-3d"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-[#1D3224]">
          <img
            src={photo.src}
            alt={photo.title}
            loading="lazy"
            style={{ objectPosition: photo.objectPosition ?? "center" }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#15241A]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FDFBF2]">
              Ampliar Quadro
            </span>
            <Maximize2 className="w-4 h-4 text-[#F3D34A]" />
          </div>
        </div>

        <div className="mt-4 px-1 flex items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#9A7B16]">
              {photo.frameNumber} — {photo.chapterLabel}
            </p>
            <h3 className="font-serif text-xl text-[#1D3224] mt-1">
              {photo.title}
            </h3>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SwipeableDeck3D({
  photos,
  onOpenLightbox,
}: {
  photos: WeddingPhoto[];
  onOpenLightbox: (index: number) => void;
}) {
  const [index, setIndex] = useState(0);

  const safeIndex = index % photos.length;

  const next = () => setIndex((i) => (i + 1) % photos.length);
  const prev = () => setIndex((i) => (i - 1 + photos.length) % photos.length);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      next();
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      prev();
    }
  };

  // Show up to top 3 cards in a tactile 3D stack
  const stackCount = Math.min(3, photos.length);
  const stackOffsets = Array.from(
    { length: stackCount },
    (_, i) => stackCount - 1 - i
  );
  const currentPhoto = photos[safeIndex];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[360px] sm:max-w-[400px] h-[490px] sm:h-[540px] perspective-1600 select-none">
        {stackOffsets.map((offset) => {
          const itemIdx = (safeIndex + offset) % photos.length;
          const photo = photos[itemIdx];
          const isTop = offset === 0;

          return (
            <motion.div
              key={`${photo.id}-${offset}`}
              drag={isTop ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              onDragEnd={isTop ? handleDragEnd : undefined}
              animate={{
                scale: 1 - offset * 0.055,
                y: offset * 14,
                x: offset * 10,
                rotateZ: offset === 0 ? 0 : offset === 1 ? 2.8 : -2.6,
                opacity: 1 - offset * 0.18,
                zIndex: 30 - offset * 10,
              }}
              transition={{ type: "spring", stiffness: 210, damping: 24 }}
              whileDrag={{ scale: 1.02, rotateZ: 1.5, cursor: "grabbing" }}
              className={`absolute inset-0 bg-[#FFFEFA] p-3.5 pb-6 border border-[#E8DFBE] shadow-[0_24px_55px_-18px_rgba(29,50,36,0.24)] ${
                isTop ? "cursor-grab touch-pan-y" : "pointer-events-none"
              }`}
            >
              <div className="relative w-full h-[380px] sm:h-[420px] overflow-hidden bg-[#1D3224]">
                <img
                  src={photo.src}
                  alt={photo.title}
                  draggable={false}
                  style={{ objectPosition: photo.objectPosition ?? "center" }}
                  className="w-full h-full object-cover pointer-events-none"
                />
                {isTop && (
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(safeIndex)}
                    aria-label="Ampliar foto"
                    className="absolute bottom-3 right-3 p-2.5 bg-[#15241A]/80 backdrop-blur-sm text-[#F3D34A] border border-[#F3D34A]/35 hover:bg-[#1D3224] transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="mt-4 px-1 flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#9A7B16]">
                    {photo.frameNumber} — {photo.chapterLabel}
                  </p>
                  <h3 className="font-serif text-xl text-[#1D3224] mt-0.5">
                    {photo.title}
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-[#9A7B16]">
                  {safeIndex + 1}/{photos.length}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Tactile Mobile & Desktop Controls */}
      <div className="mt-10 flex items-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Foto anterior"
          className="w-12 h-12 flex items-center justify-center bg-[#FFFEFA] border border-[#D8C785] text-[#1D3224] hover:border-[#1D3224] hover:bg-[#FBF3C9] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center min-w-[170px]">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9A7B16]">
            Deslize a foto ou toque
          </p>
          <p className="font-serif italic text-base text-[#1D3224] mt-0.5">
            {currentPhoto.caption}
          </p>
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Próxima foto"
          className="w-12 h-12 flex items-center justify-center bg-[#FFFEFA] border border-[#D8C785] text-[#1D3224] hover:border-[#1D3224] hover:bg-[#FBF3C9] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default function Gallery3D() {
  const [filter, setFilter] = useState<"all" | WeddingPhoto["chapter"]>("all");
  const [viewMode, setViewMode] = useState<"deck" | "grid">("deck");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visiblePhotos =
    filter === "all"
      ? WEDDING_PHOTOS
      : WEDDING_PHOTOS.filter((p) => p.chapter === filter);

  const activePhoto = activeIndex !== null ? visiblePhotos[activeIndex] : null;

  const goPrev = () => {
    if (activeIndex === null) return;
    setActiveIndex(
      (activeIndex - 1 + visiblePhotos.length) % visiblePhotos.length
    );
  };

  const goNext = () => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex + 1) % visiblePhotos.length);
  };

  return (
    <section
      id="galeria"
      className="relative py-24 md:py-36 px-5 sm:px-6 bg-[#F7F1DA] border-b border-[#E8DFBE] overflow-hidden"
    >
      {/* Subtle Sicilian lemon sprig in lower-left corner */}
      <div className="pointer-events-none absolute -bottom-6 -left-10 opacity-45 hidden lg:block">
        <LemonBranchIllustration className="w-56 h-auto" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <SmoothReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9A7B16] mb-3">
              Interação 02 — Galeria Editorial 3D
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1D3224]">
              Ensaio Pré-Wedding
            </h2>
            <p className="mt-4 text-sm text-[#5E5C4E] leading-relaxed">
              Explore as {WEDDING_PHOTOS.length} fotografias deslizando o baralho em 3D com o dedo ou
              alterne para a grade editorial completa.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* View Mode Switcher */}
            <div className="inline-flex border border-[#D8C785] bg-[#FDFBF2] p-1 self-start">
              <button
                type="button"
                onClick={() => setViewMode("deck")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[10px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  viewMode === "deck"
                    ? "bg-[#1D3224] text-[#FDFBF2]"
                    : "text-[#5E5C4E] hover:text-[#1D3224]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Baralho 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[10px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#1D3224] text-[#FDFBF2]"
                    : "text-[#5E5C4E] hover:text-[#1D3224]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grade</span>
              </button>
            </div>

            {/* Chapter Filters */}
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((item) => {
                const active = filter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setFilter(item.key);
                      setActiveIndex(null);
                    }}
                    className={`px-3.5 py-2 text-[10px] font-mono uppercase tracking-[0.2em] border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1D3224] text-[#F3D34A] border-[#1D3224]"
                        : "bg-[#FDFBF2]/60 text-[#2B372B] border-[#D8C785] hover:border-[#1D3224]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </SmoothReveal>

        {viewMode === "deck" ? (
          <SwipeableDeck3D
            key={filter}
            photos={visiblePhotos}
            onOpenLightbox={(idx) => setActiveIndex(idx)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {visiblePhotos.map((photo, index) => (
              <PhotoCard3D
                key={photo.id}
                photo={photo}
                onSelect={() => setActiveIndex(index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Editorial Lightbox with Mobile Swipe Support */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 bg-[#15241A]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Fechar"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 p-3 text-[#FDFBF2]/85 hover:text-[#F3D34A] border border-[#F3D34A]/30 bg-[#15241A]/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Foto anterior"
              className="hidden sm:flex absolute left-6 p-3 text-[#FDFBF2]/80 hover:text-[#F3D34A] border border-[#F3D34A]/25 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Próxima foto"
              className="hidden sm:flex absolute right-6 p-3 text-[#FDFBF2]/80 hover:text-[#F3D34A] border border-[#F3D34A]/25 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) goNext();
                if (info.offset.x > 50) goPrev();
              }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] bg-[#FDFBF2] overflow-hidden shadow-2xl border border-[#F3D34A]/30"
            >
              <div className="bg-[#15241A] max-h-[58vh] md:max-h-[75vh] flex items-center justify-center">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className="max-h-[58vh] md:max-h-[75vh] w-full object-contain"
                />
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9A7B16]">
                    {activePhoto.frameNumber}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#1D3224] mt-2 sm:mt-3">
                    {activePhoto.title}
                  </h3>
                  <div className="w-10 h-px bg-[#E8C43A] my-4 sm:my-5" />
                  <p className="text-sm text-[#5E5C4E] leading-relaxed">
                    {activePhoto.caption}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#E8DFBE] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B16]">
                  <span>{activePhoto.chapterLabel}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={goPrev}
                      className="sm:hidden p-1.5 border border-[#E8DFBE] text-[#1D3224]"
                      aria-label="Anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span>
                      {(activeIndex ?? 0) + 1} / {visiblePhotos.length}
                    </span>
                    <button
                      type="button"
                      onClick={goNext}
                      className="sm:hidden p-1.5 border border-[#E8DFBE] text-[#1D3224]"
                      aria-label="Próxima"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
