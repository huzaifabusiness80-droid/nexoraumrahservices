"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaSearchPlus,
  FaTimes,
} from "react-icons/fa";

interface EcommerceCardImageProps {
  src: string;
  gallery?: string[];
  alt: string;
  href?: string;
  className?: string;
  sizes?: string;
  children?: React.ReactNode;
}

export default function EcommerceCardImage({
  src,
  gallery = [],
  alt,
  href,
  className = "w-full md:w-[380px] lg:w-[420px] xl:w-[460px] h-72 md:h-auto md:min-h-[300px]",
  sizes = "(max-width: 768px) 100vw, 460px",
  children,
}: EcommerceCardImageProps) {
  const allImages = [...new Set([src, ...gallery].filter(Boolean))];
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeSrc = allImages[activeIndex] || src;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  }, [allImages.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  }, [allImages.length]);

  const openLightbox = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setActiveIndex(0);
    setLightboxOpen(true);
  }, []);

  const handleMouseEnter = () => {
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setActiveIndex(0);
      setLightboxOpen(true);
    }, 220);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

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

  const innerContent = (
    <div className="relative w-full h-full rounded-xl overflow-hidden bg-zinc-100 cursor-zoom-in">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 ease-out group-hover/img:scale-105"
      />
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          openLightbox();
        }}
        className="absolute bottom-3 right-3 z-10 bg-black/75 hover:bg-[#c5a059] text-white hover:text-black text-[11px] font-semibold px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer"
        aria-label={`View full photos for ${alt}`}
      >
        <FaExpand className="text-[10px]" />
        <span>
          View Full {allImages.length > 1 ? `(${allImages.length})` : ""}
        </span>
      </button>
      {children}
    </div>
  );

  return (
    <>
      <div
        className={`relative shrink-0 group/img ${className}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {href ? (
          <Link href={href} className="block w-full h-full">
            {innerContent}
          </Link>
        ) : (
          <div onClick={openLightbox} className="w-full h-full">
            {innerContent}
          </div>
        )}
      </div>

      {/* Full-Page E-Commerce Lightbox Modal with Bottom Gallery Thumbnails */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} full photo gallery`}
        >
          <div
            className="w-full max-w-6xl flex items-center justify-between text-white mb-3 px-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 min-w-0">
              <FaSearchPlus className="text-[#c5a059] shrink-0" />
              <p className="text-sm sm:text-base font-bold truncate">{alt}</p>
              {allImages.length > 1 && (
                <span className="text-xs text-zinc-400 shrink-0">
                  ({activeIndex + 1} / {allImages.length})
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo viewer"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <FaTimes className="text-lg" />
            </button>
          </div>

          <div
            className="relative w-full max-w-6xl h-[65vh] sm:h-[74vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeSrc}
              alt={`${alt} - photo ${activeIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/65 hover:bg-[#c5a059] text-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FaChevronLeft />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/65 hover:bg-[#c5a059] text-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FaChevronRight />
                </button>
              </>
            )}
          </div>

          {/* Bottom Gallery Thumbnails */}
          {allImages.length > 1 && (
            <div
              className="mt-4 flex items-center gap-2.5 overflow-x-auto max-w-full px-3 py-2 bg-black/50 rounded-xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              {allImages.map((imgSrc, idx) => (
                <button
                  key={`card-lb-${imgSrc}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-20 h-14 rounded-md overflow-hidden shrink-0 cursor-pointer transition-all ${
                    idx === activeIndex
                      ? "ring-2 ring-[#c5a059] opacity-100 scale-105"
                      : "opacity-55 hover:opacity-95"
                  }`}
                >
                  <Image
                    src={imgSrc}
                    alt={`${alt} thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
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
