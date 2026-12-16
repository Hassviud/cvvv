import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Search, X } from 'lucide-react';
import { STUDIO_PRESETS, StudioPreset } from '../data/presets';
import { Language } from '../i18n/translations';
import {
  ExportResolution,
  FitMode,
  SplitMode,
  TileAspect,
  TileCount,
} from '../types/splitter';

interface PresetDirectorySectionProps {
  lang: Language;
  currentMode: SplitMode;
  currentTileCount: TileCount;
  currentTileAspect: TileAspect;
  currentFitMode: FitMode;
  currentBgColor: string;
  currentResolution: ExportResolution;
  onApplyPreset: (preset: StudioPreset) => void;
}

export const PresetDirectorySection: React.FC<PresetDirectorySectionProps> = ({
  lang,
  currentMode,
  currentTileCount,
  currentTileAspect,
  currentFitMode,
  currentBgColor,
  currentResolution,
  onApplyPreset,
}) => {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();

  const filteredPresets = useMemo(() => {
    if (!normalizedQuery) return STUDIO_PRESETS;
    return STUDIO_PRESETS.filter((preset) => {
      const haystack = [
        preset.titleEn,
        preset.titleAr,
        preset.summaryEn,
        preset.summaryAr,
        preset.dimensionsLabel,
        preset.useCaseEn,
        preset.useCaseAr,
        preset.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const isPresetActive = (preset: StudioPreset) => {
    const basicMatch =
      preset.mode === currentMode &&
      preset.tileCount === currentTileCount &&
      preset.tileAspect === currentTileAspect &&
      preset.fitMode === currentFitMode &&
      preset.resolution === currentResolution;
    if (!basicMatch) return false;
    if (preset.fitMode === 'contain') {
      return preset.bgColor === currentBgColor;
    }
    return true;
  };

  return (
    <section
      id="formats"
      className="scroll-mt-20 border-t border-[#E4E4E7] bg-white py-14"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-[#09090B] [text-wrap:balance]">
              {lang === 'en'
                ? 'Ready-to-Use Sizes, Grids & Carousel Presets'
                : 'مقاسات وقوالب جاهزة — اضغط لتطبيقها فوراً'}
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              {lang === 'en'
                ? 'Click any layout preset below to configure the splitter instantly for Instagram carousels, 3-column profile grids, TikTok Photo Mode, or high-res prints.'
                : 'اختر أي قالب من المقاسات والأنماط أدناه لضبط أداة التقطيع فوراً بما يناسب انستغرام أو تيك توك أو شبكة البروفايل.'}
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#71717A] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Filter presets (e.g. 4:5, 3x3, tiktok)...'
                  : 'ابحث في القوالب (مثل 4:5, 3x3)...'
              }
              aria-label={
                lang === 'en'
                  ? 'Filter supported presets and sizes'
                  : 'تصفية القوالب والمقاسات'
              }
              className="w-full ps-9 pe-8 py-2 text-xs bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg text-[#09090B] placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={lang === 'en' ? 'Clear search' : 'مسح البحث'}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#09090B]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {filteredPresets.length === 0 ? (
          <div className="p-8 text-center border border-[#E4E4E7] rounded-xl bg-[#FAFAFA] text-sm text-[#52525B]">
            {lang === 'en'
              ? `No matching presets found for "${query}".`
              : `لا توجد قوالب مطابقة للبحث "${query}".`}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPresets.map((preset) => {
              const active = isPresetActive(preset);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className={`group text-start p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 ${
                    active
                      ? 'bg-[#FFF1F2]/50 border-[#E11D48] ring-1 ring-[#E11D48]/20'
                      : 'bg-[#FAFAFA] border-[#E4E4E7] hover:bg-white hover:border-[#09090B]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#71717A] mb-2">
                      <span className="font-mono-num text-[#52525B]">
                        {preset.dimensionsLabel}
                      </span>
                      {active ? (
                        <span className="inline-flex items-center gap-1 font-medium text-[#E11D48] shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>{lang === 'en' ? 'Active' : 'مُفعّل'}</span>
                        </span>
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#09090B] transition-colors shrink-0" />
                      )}
                    </div>

                    <h3 className="text-sm font-semibold text-[#09090B]">
                      {lang === 'en' ? preset.titleEn : preset.titleAr}
                    </h3>

                    <p className="mt-1.5 text-xs text-[#52525B] leading-relaxed">
                      {lang === 'en' ? preset.summaryEn : preset.summaryAr}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E4E4E7]/80 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#71717A] truncate">
                      {lang === 'en' ? preset.useCaseEn : preset.useCaseAr}
                    </span>
                    <span className="font-medium text-[#09090B] group-hover:text-[#E11D48] transition-colors whitespace-nowrap shrink-0">
                      {lang === 'en' ? 'Apply preset' : 'تطبيق القالب'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
