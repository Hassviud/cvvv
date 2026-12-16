import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Grid3X3,
  Heart,
  Layers,
  MessageCircle,
  Send,
  Smartphone,
} from 'lucide-react';
import { Language, Translations } from '../i18n/translations';
import { GeneratedTile, SplitMode, TileAspect } from '../types/splitter';
import { triggerSingleDownload } from '../utils/imageSplitter';

interface LivePreviewPanelProps {
  tiles: GeneratedTile[];
  mode: SplitMode;
  tileAspect: TileAspect;
  isGenerating: boolean;
  t: Translations;
  lang: Language;
}

type PreviewTab = 'carousel' | 'profile' | 'tiles';

export const LivePreviewPanel: React.FC<LivePreviewPanelProps> = ({
  tiles,
  mode,
  tileAspect,
  isGenerating,
  t,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTab>(
    mode === 'carousel' ? 'carousel' : 'profile'
  );
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLiked, setIsLiked] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab(mode === 'carousel' ? 'carousel' : 'profile');
    setCurrentSlide(0);
  }, [mode, tiles.length]);

  const sortedCarouselTiles = [...tiles].sort((a, b) => a.visualIndex - b.visualIndex);

  const goToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(sortedCarouselTiles.length - 1, idx));
    setCurrentSlide(clamped);
    if (trackRef.current) {
      const slideWidth = trackRef.current.clientWidth;
      trackRef.current.scrollTo({
        left: clamped * slideWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    if (width <= 0) return;
    const idx = Math.round(trackRef.current.scrollLeft / width);
    if (idx !== currentSlide && idx >= 0 && idx < sortedCarouselTiles.length) {
      setCurrentSlide(idx);
    }
  };

  return (
    <section
      id="preview"
      className="scroll-mt-20 bg-white border border-[#E4E4E7] rounded-xl p-5 sm:p-6 flex flex-col gap-5"
    >
      {/* Header & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F4F5] pb-4">
        <div>
          <h2 className="text-base font-semibold text-[#09090B]">
            {t.preview.title}
          </h2>
          <p className="text-xs text-[#71717A] mt-0.5">
            {activeTab === 'carousel'
              ? t.preview.subtitleCarousel
              : activeTab === 'profile'
              ? t.preview.subtitleProfile
              : t.preview.subtitleTiles}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4F4F5] rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('carousel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'carousel'
                ? 'bg-white text-[#09090B] shadow-xs'
                : 'text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{t.preview.tabCarousel}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'profile'
                ? 'bg-white text-[#09090B] shadow-xs'
                : 'text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>{t.preview.tabProfile}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tiles')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'tiles'
                ? 'bg-white text-[#09090B] shadow-xs'
                : 'text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {t.preview.tabTiles} ({tiles.length})
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Interactive Seamless Carousel Phone Mockup */}
      {activeTab === 'carousel' && (
        <div className="flex flex-col items-center py-2">
          <div
            dir="ltr"
            className="w-full max-w-[360px] bg-white border border-[#E4E4E7] rounded-2xl overflow-hidden shadow-xs"
          >
            {/* Instagram Post Top Row */}
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#F4F4F5]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#09090B] text-white flex items-center justify-center text-[11px] font-semibold">
                  GS
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#09090B]">
                    gridslice.studio
                  </div>
                  <div className="text-[11px] text-[#71717A]">
                    Seamless Panorama
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-[11px] font-medium text-[#52525B]">
                {currentSlide + 1} / {sortedCarouselTiles.length}
              </span>
            </div>

            {/* Swipeable Carousel Viewport */}
            <div className="relative group bg-zinc-100">
              <div
                ref={trackRef}
                onScroll={handleTrackScroll}
                className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {sortedCarouselTiles.map((tile) => (
                  <div
                    key={tile.id}
                    className={`w-full shrink-0 snap-center ${
                      tileAspect === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                    }`}
                  >
                    <img
                      src={tile.dataUrl}
                      alt={t.preview.slideAlt(tile.visualIndex)}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                ))}
              </div>

              {/* Left/Right Navigation Controls */}
              {currentSlide > 0 && (
                <button
                  type="button"
                  onClick={() => goToSlide(currentSlide - 1)}
                  aria-label={t.preview.prevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              {currentSlide < sortedCarouselTiles.length - 1 && (
                <button
                  type="button"
                  onClick={() => goToSlide(currentSlide + 1)}
                  aria-label={t.preview.nextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Instagram Action Bar & Slide Dots */}
            <div className="px-3.5 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsLiked((v) => !v)}
                  aria-label={t.preview.likeAria}
                  className="text-[#09090B] hover:opacity-70 transition-opacity"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isLiked ? 'fill-[#E11D48] text-[#E11D48]' : ''
                    }`}
                  />
                </button>
                <MessageCircle className="w-5 h-5 text-[#09090B]" />
                <Send className="w-5 h-5 text-[#09090B]" />
              </div>

              {/* Slide Dots */}
              <div className="flex items-center gap-1">
                {sortedCarouselTiles.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`${t.preview.tabCarousel} ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentSlide
                        ? 'w-3 bg-[#E11D48]'
                        : 'w-1.5 bg-zinc-300 hover:bg-zinc-400'
                    }`}
                  />
                ))}
              </div>

              <Bookmark className="w-5 h-5 text-[#09090B]" />
            </div>
          </div>

          {/* Quick Slide Strip Selector */}
          <div
            dir="ltr"
            className="mt-4 flex items-center gap-2 text-xs text-[#52525B]"
          >
            <button
              type="button"
              onClick={() => goToSlide(currentSlide - 1)}
              disabled={currentSlide === 0}
              className="px-3 py-1.5 rounded-lg border border-[#E4E4E7] hover:bg-zinc-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {t.preview.previous}
            </button>
            <span className="font-mono-num px-2 text-[#09090B] font-medium">
              {currentSlide + 1} / {sortedCarouselTiles.length}
            </span>
            <button
              type="button"
              onClick={() => goToSlide(currentSlide + 1)}
              disabled={currentSlide >= sortedCarouselTiles.length - 1}
              className="px-3 py-1.5 rounded-lg border border-[#E4E4E7] hover:bg-zinc-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {t.preview.swipeNext}
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Instagram 3-Column Profile Grid Mockup */}
      {activeTab === 'profile' && (
        <div className="flex flex-col items-center py-2">
          <div
            dir="ltr"
            className="w-full max-w-[360px] bg-white border border-[#E4E4E7] rounded-2xl overflow-hidden shadow-xs"
          >
            {/* Minimal Profile Header */}
            <div className="px-4 py-3.5 border-b border-[#F4F4F5] flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#09090B] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                GS
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[#09090B] truncate">
                  gridslice.studio
                </div>
                <div className="text-[11px] text-[#71717A] font-mono-num mt-0.5">
                  {t.preview.profilePostsMeta(tiles.length)}
                </div>
              </div>
            </div>

            {/* 3-Column Profile Grid */}
            <div className="grid grid-cols-3 gap-[2px] bg-white p-[2px]">
              {sortedCarouselTiles.map((tile) => (
                <div
                  key={tile.id}
                  className={`relative bg-zinc-100 overflow-hidden ${
                    tileAspect === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                  }`}
                >
                  <img
                    src={tile.dataUrl}
                    alt={t.preview.tileAlt(tile.visualIndex)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 text-[10px] font-mono-num font-semibold text-white bg-black/60 rounded leading-none">
                    #{tile.publishOrder}
                  </span>
                </div>
              ))}

              {/* Placeholder older posts below to give realistic profile context */}
              {[0, 1, 2].map((placeholder) => (
                <div
                  key={`old-${placeholder}`}
                  className="aspect-square bg-[#F4F4F5] flex items-center justify-center"
                >
                  <div className="w-4 h-4 rounded-sm bg-zinc-200" />
                </div>
              ))}
            </div>
          </div>

          {mode === 'grid' && tiles.length > 3 && (
            <p className="mt-3 text-xs text-[#52525B] text-center max-w-sm leading-relaxed">
              {t.preview.gridOrderNoteBefore}{' '}
              <span className="font-mono-num font-semibold text-[#09090B]">
                #1
              </span>{' '}
              {t.preview.gridOrderNoteMiddle}{' '}
              <span className="font-mono-num font-semibold text-[#09090B]">
                #{tiles.length}
              </span>
              {t.preview.gridOrderNoteAfter}
            </p>
          )}
        </div>
      )}

      {/* Tab 3: Individual Tiles Grid with 1-Click Download */}
      {activeTab === 'tiles' && (
        <div dir="ltr" className="grid grid-cols-3 gap-3">
          {sortedCarouselTiles.map((tile) => (
            <div
              key={tile.id}
              className="group relative border border-[#E4E4E7] rounded-lg overflow-hidden bg-zinc-50 flex flex-col"
            >
              <div
                className={`relative overflow-hidden bg-zinc-100 ${
                  tileAspect === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                }`}
              >
                <img
                  src={tile.dataUrl}
                  alt={tile.filename}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
                <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[11px] font-mono-num font-semibold text-white bg-black/70 rounded">
                  #{tile.publishOrder}
                </span>
              </div>

              <div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="px-2.5 py-2 flex items-center justify-between gap-2 bg-white border-t border-[#E4E4E7]"
              >
                <span className="font-mono-num text-[11px] text-[#52525B] truncate">
                  {tile.width}×{tile.height}
                </span>
                <button
                  type="button"
                  onClick={() => triggerSingleDownload(tile.blob, tile.filename)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#E11D48] hover:text-[#BE123C] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.preview.downloadTile}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isGenerating && (
        <div className="text-xs text-[#71717A] text-center">
          {t.preview.updating}
        </div>
      )}
    </section>
  );
};
