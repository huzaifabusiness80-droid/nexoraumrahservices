"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaTimes,
} from "react-icons/fa";

interface ServiceImageGalleryProps {
  mainImage?: string;
  images: string[];
  alt: string;
  topLeftOverlay?: React.ReactNode;
  bottomOverlay?: React.ReactNode;
  heroHeightClass?: string;
}

export default function ServiceImageGallery({
  mainImage,
  images,
  alt,
  topLeftOverlay,
  bottomOverlay,
  heroHeightClass = "h-[380px] sm:h-[520px] lg:h-[600px]",
}: ServiceImageGalleryProps) {
  const allImages = [
    ...(mainImage ? [mainImage] : []),
    ...images.filter(Boolean),
  ];
  const uniqueImages = [...new Set(allImages)].slice(0, 7);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeSrc = uniqueImages[activeIndex] || mainImage || uniqueImages[0] || "";

  const goPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === 0 ? uniqueImages.length - 1 : prev - 1
    );
  }, [uniqueImages.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === uniqueImages.length - 1 ? 0 : prev + 1
    );
  }, [uniqueImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  if (uniqueImages.length === 0) {
    return null;
  }

  return (
    <>
      {/* Main E-Commerce Image Stage (when mainImage is provided) */}
      {mainImage && (
        <div
          className={`relative w-full ${heroHeightClass} bg-zinc-900 group cursor-zoom-in overflow-hidden`}
          onClick={() => setLightboxOpen(true)}
        >
          <Image
            src={activeSrc}
            alt={alt}
            fill
            sizes="(max-width: 1024px) 100vw, 800px"
            priority
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {topLeftOverlay && (
            <div
              className="absolute top-4 left-4 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              {topLeftOverlay}
            </div>
          )}

          {/* Expand / Zoom indicator */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(true);
            }}
            aria-label="Enlarge photo"
            className="absolute top-4 right-4 z-10 bg-black/70 hover:bg-[#c5a059] text-white hover:text-black px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FaExpand className="text-[11px]" />
            <span>View Full</span>
          </button>

          {/* Left/Right arrows if multiple images */}
          {uniqueImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <FaChevronLeft className="text-xs" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <FaChevronRight className="text-xs" />
              </button>
            </>
          )}

          {bottomOverlay && (
            <div className="pointer-events-none absolute bottom-6 left-6 right-6 z-10 text-white">
              {bottomOverlay}
            </div>
          )}
        </div>
      )}

      {/* Thumbnail Strip (Click switches main image in-place, never opens a new tab) */}
      {uniqueImages.length > (mainImage ? 1 : 0) && (
        <div
          className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-7 gap-2.5 border-t border-zinc-200 bg-white p-3.5"
          aria-label={`${alt} photo gallery`}
        >
          {uniqueImages.map((src, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => {
                  setActiveIndex(index);
                  if (!mainImage) setLightboxOpen(true);
                }}
                className={`relative block aspect-[4/3] overflow-hidden rounded-md bg-zinc-100 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5a059] ${
                  isActive
                    ? "ring-2 ring-[#c5a059] ring-offset-1 opacity-100"
                    : "opacity-75 hover:opacity-100"
                }`}
                aria-label={`View ${alt} photo ${index + 1}`}
                aria-pressed={isActive}
              >
                <Image
                  src={src}
                  alt={`${alt} - photo ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 25vw, 14vw"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* In-Page E-Commerce Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} enlarged photo`}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <FaTimes className="text-lg" />
          </button>

          <div
            className="relative w-full max-w-5xl h-[65vh] sm:h-[75vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeSrc}
              alt={`${alt} - photo ${activeIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />

            {uniqueImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-[#c5a059] text-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FaChevronLeft />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-[#c5a059] text-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FaChevronRight />
                </button>
              </>
            )}
          </div>

          {uniqueImages.length > 1 && (
            <div
              className="mt-4 flex items-center gap-2 overflow-x-auto max-w-full px-2 py-1"
              onClick={(e) => e.stopPropagation()}
            >
              {uniqueImages.map((src, idx) => (
                <button
                  key={`lb-${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-16 h-12 rounded overflow-hidden shrink-0 cursor-pointer transition-all ${
                    idx === activeIndex
                      ? "ring-2 ring-[#c5a059] opacity-100"
                      : "opacity-50 hover:opacity-90"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`${alt} thumbnail ${idx + 1}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
