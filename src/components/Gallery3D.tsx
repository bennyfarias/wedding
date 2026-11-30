"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { WEDDING_PHOTOS, type WeddingPhoto } from "@/lib/photos";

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

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 9, ry: x * 11 });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6 }}
      className="perspective-1200"
    >
      <motion.div
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        onClick={onSelect}
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        className="group relative bg-[#FCFBF8] p-3 pb-5 border border-[#DFD7C8] shadow-sm hover:shadow-2xl transition-shadow cursor-pointer preserve-3d"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-[#1C2621]">
          <img
            src={photo.src}
            alt={photo.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141A16]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F6F3EC]">
              Ampliar Quadro
            </span>
            <Maximize2 className="w-4 h-4 text-[#F6F3EC]" />
          </div>
        </div>

        <div className="mt-4 px-1 flex items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#8A7355]">
              {photo.frameNumber} — {photo.chapterLabel}
            </p>
            <h3 className="font-serif text-xl text-[#1C2621] mt-1">
              {photo.title}
            </h3>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Gallery3D() {
  const [filter, setFilter] = useState<"all" | WeddingPhoto["chapter"]>("all");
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
      className="py-28 md:py-36 px-6 bg-[#EFE9DC] border-b border-[#DFD7C8]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8A7355] mb-3">
              Interação 02 — Galeria Editorial 3D
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1C2621]">
              Ensaio Pré-Wedding
            </h2>
            <p className="mt-4 text-sm text-[#6A635A] leading-relaxed">
              Onze quadros capturados entre o campo, a cabana e o lago. Passe o
              cursor sobre cada fotografia para sentir a profundidade ou clique
              para abrir em tela cheia.
            </p>
          </div>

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
                  className={`px-4 py-2 text-[10px] font-mono uppercase tracking-[0.22em] border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1C2621] text-[#F6F3EC] border-[#1C2621]"
                      : "bg-transparent text-[#3D3833] border-[#CBBFA8] hover:border-[#1C2621]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {visiblePhotos.map((photo, index) => (
            <PhotoCard3D
              key={photo.id}
              photo={photo}
              onSelect={() => setActiveIndex(index)}
            />
          ))}
        </div>
      </div>

      {/* Editorial Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 bg-[#141A16]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Fechar"
              className="absolute top-6 right-6 p-3 text-[#F6F3EC]/80 hover:text-white border border-[#F6F3EC]/20 cursor-pointer"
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
              className="absolute left-4 sm:left-8 p-3 text-[#F6F3EC]/80 hover:text-white border border-[#F6F3EC]/20 cursor-pointer"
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
              className="absolute right-4 sm:right-8 p-3 text-[#F6F3EC]/80 hover:text-white border border-[#F6F3EC]/20 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] bg-[#F6F3EC] overflow-hidden shadow-2xl"
            >
              <div className="bg-[#141A16] max-h-[75vh] flex items-center justify-center">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className="max-h-[75vh] w-full object-contain"
                />
              </div>
              <div className="p-8 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8A7355]">
                    {activePhoto.frameNumber}
                  </p>
                  <h3 className="font-serif text-3xl text-[#1C2621] mt-3">
                    {activePhoto.title}
                  </h3>
                  <div className="w-10 h-px bg-[#C4A47C] my-5" />
                  <p className="text-sm text-[#6A635A] leading-relaxed">
                    {activePhoto.caption}
                  </p>
                </div>
                <div className="pt-8 border-t border-[#DFD7C8] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A7355]">
                  <span>{activePhoto.chapterLabel}</span>
                  <span>
                    {(activeIndex ?? 0) + 1} / {visiblePhotos.length}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
