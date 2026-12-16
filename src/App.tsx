import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Columns3,
  Download,
  FileArchive,
  Grid3X3,
  ImagePlus,
  Languages,
  Layers,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { InteractiveCropStage } from './components/InteractiveCropStage';
import { LivePreviewPanel } from './components/LivePreviewPanel';
import { PresetDirectorySection } from './components/PresetDirectorySection';
import { StudioPreset } from './data/presets';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  CropTransform,
  ExportFormat,
  ExportResolution,
  FitMode,
  GeneratedTile,
  SamplePhoto,
  SplitMode,
  TileAspect,
  TileCount,
} from './types/splitter';
import {
  downloadTilesAsZip,
  generateSplitTiles,
  getGridDimensions,
  loadImageElement,
  triggerSingleDownload,
} from './utils/imageSplitter';

const SAMPLE_PHOTOS: Array<SamplePhoto & { key: 'desert' | 'architecture' | 'coastal' }> = [
  {
    id: 'desert',
    key: 'desert',
    title: 'Desert Sunset',
    category: 'Landscape',
    src: '/src/assets/images/sample_desert_panorama_1797461973297.jpg',
  },
  {
    id: 'architecture',
    key: 'architecture',
    title: 'Waterfront Museum',
    category: 'Architecture',
    src: '/src/assets/images/sample_architecture_panorama_1797461974645.jpg',
  },
  {
    id: 'coastal',
    key: 'coastal',
    title: 'Ocean Cliffs',
    category: 'Aerial',
    src: '/src/assets/images/sample_coastal_panorama_1797461973690.jpg',
  },
];

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadedObjectUrlRef = useRef<string | null>(null);
  const prevTileUrlsRef = useRef<string[]>([]);

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('gridslice_lang');
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const t = TRANSLATIONS[lang];

  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_PHOTOS[0].src);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [activeSampleKey, setActiveSampleKey] = useState<'desert' | 'architecture' | 'coastal'>('desert');
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [mode, setMode] = useState<SplitMode>('carousel');
  const [tileCount, setTileCount] = useState<TileCount>(3);
  const [tileAspect, setTileAspect] = useState<TileAspect>('1:1');
  const [fitMode, setFitMode] = useState<FitMode>('cover');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [transform, setTransform] = useState<CropTransform>({
    zoom: 1,
    panX: 0,
    panY: 0,
  });

  const [resolution, setResolution] = useState<ExportResolution>(1080);
  const [format, setFormat] = useState<ExportFormat>('png');

  const [tiles, setTiles] = useState<GeneratedTile[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Sync HTML lang, dir, document title, and canonical/og:url tags
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'en'
        ? 'GridSlice – Instagram Grid & Carousel Photo Splitter'
        : 'GridSlice – مقسم الصور العريضة إلى 3 أو 6 أو 9 مربعات';

    const canonicalUrl = window.location.origin + window.location.pathname;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;

    try {
      localStorage.setItem('gridslice_lang', lang);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [lang]);

  // Load image element whenever imageSrc changes
  useEffect(() => {
    let active = true;
    setLoadError(null);
    loadImageElement(imageSrc)
      .then((img) => {
        if (active) {
          setImageElement(img);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError(t.errors.invalidFile);
        }
      });

    return () => {
      active = false;
    };
  }, [imageSrc, t.errors.invalidFile]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (uploadedObjectUrlRef.current) {
        URL.revokeObjectURL(uploadedObjectUrlRef.current);
      }
      prevTileUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleFileSelected = useCallback(
    (file: File) => {
      const isImage =
        file.type.startsWith('image/') ||
        /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name);
      if (!isImage) {
        setLoadError(t.errors.invalidFile);
        return;
      }

      if (uploadedObjectUrlRef.current) {
        URL.revokeObjectURL(uploadedObjectUrlRef.current);
      }

      const nextUrl = URL.createObjectURL(file);
      uploadedObjectUrlRef.current = nextUrl;
      setImageSrc(nextUrl);
      setCustomFileName(file.name);
      setTransform({ zoom: 1, panX: 0, panY: 0 });
    },
    [t.errors.invalidFile]
  );

  // Support Ctrl+V / Cmd+V paste from clipboard anywhere on page
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            handleFileSelected(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileSelected]);

  const selectSamplePhoto = (
    sample: SamplePhoto & { key: 'desert' | 'architecture' | 'coastal' }
  ) => {
    if (uploadedObjectUrlRef.current) {
      URL.revokeObjectURL(uploadedObjectUrlRef.current);
      uploadedObjectUrlRef.current = null;
    }
    setImageSrc(sample.src);
    setCustomFileName(null);
    setActiveSampleKey(sample.key);
    setTransform({ zoom: 1, panX: 0, panY: 0 });
  };

  // Debounced Canvas slicing whenever image or settings change
  useEffect(() => {
    if (!imageElement) return;
    let cancelled = false;
    setIsGenerating(true);

    const timer = window.setTimeout(async () => {
      try {
        const nextTiles = await generateSplitTiles({
          image: imageElement,
          mode,
          tileCount,
          tileAspect,
          fitMode,
          bgColor,
          transform,
          resolution,
          format,
        });

        if (cancelled) {
          nextTiles.forEach((tile) => URL.revokeObjectURL(tile.dataUrl));
          return;
        }

        prevTileUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        prevTileUrlsRef.current = nextTiles.map((tile) => tile.dataUrl);
        setTiles(nextTiles);
      } catch {
        if (!cancelled) {
          setLoadError(t.errors.genericSplitError);
        }
      } finally {
        if (!cancelled) {
          setIsGenerating(false);
        }
      }
    }, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    imageElement,
    mode,
    tileCount,
    tileAspect,
    fitMode,
    bgColor,
    transform,
    resolution,
    format,
    t.errors.genericSplitError,
  ]);

  const handleDownloadZip = async () => {
    if (tiles.length === 0 || isExportingZip) return;
    setIsExportingZip(true);
    setExportNotice(null);
    try {
      await downloadTilesAsZip(tiles, mode);
      setExportNotice(t.exportBar.zipSuccess(tiles.length));
      setTimeout(() => setExportNotice(null), 3500);
    } catch {
      setLoadError(t.errors.zipFailed);
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleDownloadSequential = () => {
    if (tiles.length === 0) return;
    const ordered = [...tiles].sort((a, b) => a.publishOrder - b.publishOrder);
    ordered.forEach((tile, idx) => {
      setTimeout(() => {
        triggerSingleDownload(tile.blob, tile.filename);
      }, idx * 80);
    });
    setExportNotice(t.exportBar.individualSuccess(ordered.length));
    setTimeout(() => setExportNotice(null), 3500);
  };

  const handleApplyPreset = useCallback((preset: StudioPreset) => {
    setMode(preset.mode);
    setTileCount(preset.tileCount);
    setTileAspect(preset.tileAspect);
    setFitMode(preset.fitMode);
    setBgColor(preset.bgColor);
    setResolution(preset.resolution);
    setTransform({ zoom: 1, panX: 0, panY: 0 });
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const dims = getGridDimensions(mode, tileCount, tileAspect);
  const outTileW = resolution;
  const outTileH = Math.round(resolution / dims.tileRatio);
  const activeImageLabel = customFileName ?? t.samples[activeSampleKey];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8] text-[#09090B]">
      {/* Hidden Global File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelected(file);
          e.target.value = '';
        }}
      />

      {/* Top Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Custom Brand Mark + Wordmark */}
          <a
            href="#"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#09090B] whitespace-nowrap shrink-0"
          >
            <BrandLogo className="w-8 h-8 shrink-0" />
            <span>{t.brandName}</span>
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]">
            <a
              href="#studio"
              className="hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.tool}
            </a>
            <a
              href="#preview"
              className="hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.preview}
            </a>
            <a
              href="#guide"
              className="hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.guide}
            </a>
            <a
              href="#faq"
              className="hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.faq}
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#09090B] hover:bg-[#27272A] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{t.nav.uploadCta}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Compact Editorial Hero */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 pb-6 sm:pt-10 sm:pb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#09090B] leading-[1.2] [text-wrap:balance]">
                {t.hero.title}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#52525B] leading-relaxed">
                {t.hero.subtitle}
              </p>
            </div>

            {/* Clean unboxed metadata row + Bilingual EN/AR Switch */}
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                <span>{t.hero.metaLocal}</span>
                <span aria-hidden="true">·</span>
                <span>{t.hero.metaNoWatermark}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{t.hero.metaResolution}</span>
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 bg-[#EFEFF2] rounded-lg border border-[#E4E4E7]"
                role="group"
                aria-label="Language"
              >
                <Languages className="w-3.5 h-3.5 text-[#71717A] mx-1.5" />
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'en'
                      ? 'bg-white text-[#09090B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ar')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'ar'
                      ? 'bg-white text-[#09090B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  العربية
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Main Interactive Studio Workspace */}
        <section
          id="studio"
          className="scroll-mt-20 max-w-[1280px] mx-auto px-4 sm:px-6 pb-14"
        >
          {loadError && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-sm text-[#BE123C] flex items-center justify-between gap-4"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => setLoadError(null)}
                className="text-xs font-medium underline shrink-0"
              >
                {t.errors.dismiss}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Editor Column (7 cols on desktop) */}
            <div className="lg:col-span-7 bg-white border border-[#E4E4E7] rounded-xl p-5 sm:p-6 flex flex-col gap-5">
              {/* Sample & Upload Quick Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F4F4F5]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-[#71717A]">
                    {t.samples.tryLabel}
                  </span>
                  {SAMPLE_PHOTOS.map((sample) => {
                    const active = imageSrc === sample.src;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => selectSamplePhoto(sample)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#09090B] text-white border-[#09090B]'
                            : 'bg-white text-[#52525B] border-[#E4E4E7] hover:text-[#09090B] hover:border-zinc-300'
                        }`}
                      >
                        {t.samples[sample.key]}
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs text-[#71717A] truncate max-w-[200px]">
                  {activeImageLabel}
                </div>
              </div>

              {/* Split Configuration Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mode: Carousel vs Profile Grid */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#52525B]">
                    {t.controls.postType}
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F4F5] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setMode('carousel')}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        mode === 'carousel'
                          ? 'bg-white text-[#09090B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#09090B]'
                      }`}
                    >
                      <Columns3 className="w-3.5 h-3.5" />
                      <span>{t.controls.carouselMode}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode('grid')}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        mode === 'grid'
                          ? 'bg-white text-[#09090B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#09090B]'
                      }`}
                    >
                      <Grid3X3 className="w-3.5 h-3.5" />
                      <span>{t.controls.gridMode}</span>
                    </button>
                  </div>
                </div>

                {/* Tile Count: 3 / 6 / 9 */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#52525B]">
                    {t.controls.tileCount}
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F4F5] rounded-lg">
                    {([3, 6, 9] as TileCount[]).map((count) => {
                      const active = tileCount === count;
                      const label =
                        mode === 'carousel'
                          ? `${count} ${t.controls.slidesUnit}`
                          : count === 3
                          ? '3 (1×3)'
                          : count === 6
                          ? '6 (2×3)'
                          : '9 (3×3)';
                      return (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setTileCount(count)}
                          className={`px-2 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#E11D48] text-white shadow-xs'
                              : 'text-[#52525B] hover:text-[#09090B]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Secondary Framing Options: Aspect Ratio & Fit Mode */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-[#71717A]">
                    {t.controls.aspectLabel}:
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setTileAspect('1:1')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        tileAspect === '1:1'
                          ? 'bg-[#09090B] text-white'
                          : 'text-[#52525B] hover:bg-zinc-200/70'
                      }`}
                    >
                      {t.controls.aspectSquare}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTileAspect('4:5')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        tileAspect === '4:5'
                          ? 'bg-[#09090B] text-white'
                          : 'text-[#52525B] hover:bg-zinc-200/70'
                      }`}
                    >
                      {t.controls.aspectPortrait}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-[#71717A]">
                    {t.controls.fitLabel}:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFitMode((m) => (m === 'cover' ? 'contain' : 'cover'))
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {fitMode === 'cover' ? (
                      <>
                        <Maximize2 className="w-3 h-3" />
                        <span>{t.controls.fitCover}</span>
                      </>
                    ) : (
                      <>
                        <Minimize2 className="w-3 h-3" />
                        <span>{t.controls.fitContain}</span>
                      </>
                    )}
                  </button>

                  {fitMode === 'contain' && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setBgColor('#FFFFFF')}
                        aria-label={t.controls.bgWhite}
                        className={`w-5 h-5 rounded border ${
                          bgColor === '#FFFFFF'
                            ? 'ring-2 ring-[#E11D48] border-zinc-400'
                            : 'border-zinc-300'
                        } bg-white`}
                      />
                      <button
                        type="button"
                        onClick={() => setBgColor('#09090B')}
                        aria-label={t.controls.bgBlack}
                        className={`w-5 h-5 rounded border ${
                          bgColor === '#09090B'
                            ? 'ring-2 ring-[#E11D48] border-zinc-400'
                            : 'border-zinc-300'
                        } bg-[#09090B]`}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Visual Crop Stage */}
              <InteractiveCropStage
                imageSrc={imageSrc}
                imageElement={imageElement}
                mode={mode}
                tileCount={tileCount}
                tileAspect={tileAspect}
                fitMode={fitMode}
                bgColor={bgColor}
                transform={transform}
                onTransformChange={setTransform}
                onFileSelected={handleFileSelected}
                onOpenFilePicker={() => fileInputRef.current?.click()}
                t={t}
              />

              {/* Export Controls Footer */}
              <div className="pt-4 border-t border-[#E4E4E7] flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Live Output Spec Summary */}
                  <div className="flex items-center gap-2 text-xs text-[#52525B]">
                    <Layers className="w-3.5 h-3.5 text-[#71717A]" />
                    <span className="font-mono-num font-medium text-[#09090B]">
                      {dims.cols * dims.rows} {t.exportBar.tilesLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      {outTileW}×{outTileH} px
                    </span>
                    {imageElement && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-[#71717A]">
                          {t.exportBar.originalLabel}: {imageElement.naturalWidth}×
                          {imageElement.naturalHeight}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Format & Resolution */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 p-0.5 bg-[#F4F4F5] rounded-md">
                      {([1080, 2160] as ExportResolution[]).map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => setResolution(res)}
                          className={`px-2 py-1 font-mono-num text-[11px] font-medium rounded transition-colors ${
                            resolution === res
                              ? 'bg-white text-[#09090B] shadow-xs'
                              : 'text-[#52525B] hover:text-[#09090B]'
                          }`}
                        >
                          {res}px
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 p-0.5 bg-[#F4F4F5] rounded-md">
                      {(['png', 'jpeg'] as ExportFormat[]).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setFormat(fmt)}
                          className={`px-2 py-1 font-mono-num text-[11px] font-medium uppercase rounded transition-colors ${
                            format === fmt
                              ? 'bg-white text-[#09090B] shadow-xs'
                              : 'text-[#52525B] hover:text-[#09090B]'
                          }`}
                        >
                          {fmt === 'jpeg' ? 'JPG' : 'PNG'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary Export Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={tiles.length === 0 || isGenerating || isExportingZip}
                    className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                  >
                    <FileArchive className="w-4 h-4" />
                    <span>
                      {isExportingZip
                        ? t.exportBar.preparingZip
                        : `${t.exportBar.downloadZip} (${tiles.length} ZIP)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadSequential}
                    disabled={tiles.length === 0 || isGenerating}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#09090B] bg-white border border-[#E4E4E7] hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.exportBar.downloadIndividual}</span>
                  </button>
                </div>

                {exportNotice && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{exportNotice}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Live Preview Column (5 cols on desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-22">
              <LivePreviewPanel
                tiles={tiles}
                mode={mode}
                tileAspect={tileAspect}
                isGenerating={isGenerating}
                t={t}
                lang={lang}
              />
            </div>
          </div>
        </section>

        {/* How to Publish Guide */}
        <section
          id="guide"
          className="scroll-mt-20 border-t border-[#E4E4E7] bg-white py-14"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="max-w-xl mb-10">
              <h2 className="font-display text-2xl font-bold text-[#09090B] [text-wrap:balance]">
                {t.guide.title}
              </h2>
              <p className="mt-2 text-sm text-[#52525B]">{t.guide.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.guide.steps.map((step) => (
                <div
                  key={step.num}
                  className="p-6 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA]"
                >
                  <div className="font-mono-num text-xs font-semibold text-[#E11D48] mb-3">
                    {step.num}
                  </div>
                  <h3 className="text-base font-semibold text-[#09090B] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#52525B] leading-relaxed">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="scroll-mt-20 border-t border-[#E4E4E7] bg-[#F7F7F8] py-14"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-[#09090B] mb-8">
              {t.faq.title}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              {t.faq.items.map((item, idx) => (
                <div key={idx} className="pt-5 border-t border-[#E4E4E7]">
                  <h3 className="text-sm font-semibold text-[#09090B] mb-2">
                    {item.q}
                  </h3>
                  <p className="text-sm text-[#52525B] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Clickable Format & Grid Presets */}
        <PresetDirectorySection
          lang={lang}
          currentMode={mode}
          currentTileCount={tileCount}
          currentTileAspect={tileAspect}
          currentFitMode={fitMode}
          currentBgColor={bgColor}
          currentResolution={resolution}
          onApplyPreset={handleApplyPreset}
        />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E4E4E7] bg-white py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="flex items-center gap-2">
            <BrandLogo className="w-5 h-5" />
            <span>{t.footer.tagline}</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#studio" className="hover:text-[#09090B] transition-colors">
              {t.nav.tool}
            </a>
            <a href="#guide" className="hover:text-[#09090B] transition-colors">
              {t.nav.guide}
            </a>
            <a href="#faq" className="hover:text-[#09090B] transition-colors">
              {t.nav.faq}
            </a>
            <a href="#formats" className="hover:text-[#09090B] transition-colors">
              {lang === 'en' ? 'Formats' : 'الصيغ'}
            </a>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="font-medium text-[#09090B] hover:text-[#E11D48] transition-colors"
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
