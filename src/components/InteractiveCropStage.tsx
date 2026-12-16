import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Move, RotateCcw, Upload, ZoomIn, ZoomOut } from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  CropTransform,
  FitMode,
  SplitMode,
  TileAspect,
  TileCount,
} from '../types/splitter';
import { computeImagePlacement, getGridDimensions } from '../utils/imageSplitter';

interface InteractiveCropStageProps {
  imageSrc: string;
  imageElement: HTMLImageElement | null;
  mode: SplitMode;
  tileCount: TileCount;
  tileAspect: TileAspect;
  fitMode: FitMode;
  bgColor: string;
  transform: CropTransform;
  onTransformChange: React.Dispatch<React.SetStateAction<CropTransform>>;
  onFileSelected: (file: File) => void;
  onOpenFilePicker: () => void;
  t: Translations;
}

export const InteractiveCropStage: React.FC<InteractiveCropStageProps> = ({
  imageSrc,
  imageElement,
  mode,
  tileCount,
  tileAspect,
  fitMode,
  bgColor,
  transform,
  onTransformChange,
  onFileSelected,
  onOpenFilePicker,
  t,
}) => {
  const innerMeasureRef = useRef<HTMLDivElement>(null);
  const [frameSize, setFrameSize] = useState({ width: 560, height: 187 });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isDragOverFile, setIsDragOverFile] = useState(false);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startPanX: number;
    startPanY: number;
    maxPanX: number;
    maxPanY: number;
  } | null>(null);

  const { cols, rows, frameAspect } = getGridDimensions(mode, tileCount, tileAspect);
  const totalTiles = cols * rows;

  // Measure the inner unpadded width so the crop frame never overflows its padded container
  useEffect(() => {
    const el = innerMeasureRef.current;
    if (!el) return;

    const updateSize = () => {
      const availW = Math.max(220, el.clientWidth);
      const maxH = 420;
      let w = availW;
      let h = w / frameAspect;
      if (h > maxH) {
        h = maxH;
        w = h * frameAspect;
      }
      setFrameSize({ width: Math.round(w), height: Math.round(h) });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [frameAspect]);

  const placement = imageElement
    ? computeImagePlacement(
        imageElement.naturalWidth,
        imageElement.naturalHeight,
        frameSize.width,
        frameSize.height,
        transform,
        fitMode
      )
    : null;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!placement) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDraggingImage(true);
      dragStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        startPanX: transform.panX,
        startPanY: transform.panY,
        maxPanX: placement.maxPanX,
        maxPanY: placement.maxPanY,
      };
    },
    [placement, transform.panX, transform.panY]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStartRef.current) return;
      const { clientX, clientY, startPanX, startPanY, maxPanX, maxPanY } =
        dragStartRef.current;
      const dx = e.clientX - clientX;
      const dy = e.clientY - clientY;

      const nextPanX =
        maxPanX > 0.5
          ? Math.max(-1, Math.min(1, startPanX + dx / maxPanX))
          : 0;
      const nextPanY =
        maxPanY > 0.5
          ? Math.max(-1, Math.min(1, startPanY + dy / maxPanY))
          : 0;

      onTransformChange((prev) => ({
        ...prev,
        panX: nextPanX,
        panY: nextPanY,
      }));
    },
    [onTransformChange]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragStartRef.current = null;
      setIsDraggingImage(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOverFile(false);
      const file = e.dataTransfer.files?.[0];
      if (
        file &&
        (file.type.startsWith('image/') ||
          /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name))
      ) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  const handleZoomStep = (delta: number) => {
    onTransformChange((prev) => ({
      ...prev,
      zoom: Math.max(1, Math.min(3, Number((prev.zoom + delta).toFixed(2)))),
    }));
  };

  const canPan = placement ? placement.maxPanX > 1 || placement.maxPanY > 1 : false;

  return (
    <div className="flex flex-col gap-4">
      {/* Stage Canvas Wrapper */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOverFile(true);
        }}
        onDragLeave={() => setIsDragOverFile(false)}
        onDrop={handleDrop}
        className={`relative w-full min-h-[250px] flex items-center justify-center rounded-xl border transition-colors bg-[#EFEFF2] p-4 sm:p-6 overflow-hidden ${
          isDragOverFile
            ? 'border-[#E11D48] bg-[#E11D48]/[0.04]'
            : 'border-[#E4E4E7]'
        }`}
      >
        <div
          ref={innerMeasureRef}
          className="w-full flex items-center justify-center"
        >
          {/* Exact Aspect Crop Frame (always LTR so visual grid matches Instagram) */}
          <div
            dir="ltr"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              width: `${frameSize.width}px`,
              height: `${frameSize.height}px`,
              backgroundColor: fitMode === 'contain' ? bgColor : '#18181B',
            }}
            className={`relative overflow-hidden select-none touch-none shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/15 ${
              canPan
                ? isDraggingImage
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-default'
            }`}
          >
            {imageElement && placement ? (
              <img
                src={imageSrc}
                alt={t.cropStage.previewAlt}
                referrerPolicy="no-referrer"
                draggable={false}
                style={{
                  width: `${placement.drawW}px`,
                  height: `${placement.drawH}px`,
                  transform: `translate3d(${placement.offsetX}px, ${placement.offsetY}px, 0)`,
                }}
                className="absolute top-0 left-0 max-w-none pointer-events-none select-none will-change-transform"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-zinc-200 text-zinc-500 text-sm">
                {t.cropStage.loadingImage}
              </div>
            )}

            {/* Precision Slice Grid Overlay */}
            <div
              className="absolute inset-0 pointer-events-none grid"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalTiles }).map((_, idx) => {
                const visualNum = idx + 1;
                const publishOrder =
                  mode === 'grid' && rows > 1 ? totalTiles - visualNum + 1 : visualNum;
                const colIdx = idx % cols;
                const rowIdx = Math.floor(idx / cols);

                return (
                  <div
                    key={idx}
                    className={`relative border-white/75 ${
                      colIdx < cols - 1 ? 'border-r border-dashed' : ''
                    } ${rowIdx < rows - 1 ? 'border-b border-dashed' : ''}`}
                    style={{
                      boxShadow: 'inset 0 0 0 0.5px rgba(9, 9, 11, 0.25)',
                    }}
                  >
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[11px] font-mono-num font-semibold leading-none text-white bg-black/60 backdrop-blur-[2px] rounded">
                      {mode === 'grid' && rows > 1 ? `${publishOrder}` : `${visualNum}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* File Drop Overlay */}
        {isDragOverFile && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-white/90 backdrop-blur-xs">
            <Upload className="w-7 h-7 text-[#E11D48]" />
            <p className="text-sm font-semibold text-[#09090B]">
              {t.cropStage.dropHint}
            </p>
          </div>
        )}
      </div>

      {/* Interactive Pan & Zoom Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-3 min-w-[220px] flex-1 max-w-sm">
          <button
            type="button"
            onClick={() => handleZoomStep(-0.15)}
            disabled={transform.zoom <= 1}
            aria-label={t.cropStage.zoomOut}
            className="p-2 rounded-lg border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <div className="flex-1 flex items-center gap-2.5">
            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={transform.zoom}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onTransformChange((prev) => ({
                  ...prev,
                  zoom: val,
                }));
              }}
              aria-label={t.cropStage.zoomSlider}
              className="studio-slider w-full"
            />
            <span className="font-mono-num text-xs font-medium text-[#52525B] w-11 text-center shrink-0">
              {transform.zoom.toFixed(1)}×
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleZoomStep(0.15)}
            disabled={transform.zoom >= 3}
            aria-label={t.cropStage.zoomIn}
            className="p-2 rounded-lg border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {canPan && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#52525B] mx-1">
              <Move className="w-3.5 h-3.5 text-[#71717A]" />
              <span>{t.cropStage.dragHint}</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => onTransformChange({ zoom: 1, panX: 0, panY: 0 })}
            disabled={
              transform.zoom <= 1.01 &&
              Math.abs(transform.panX) < 0.01 &&
              Math.abs(transform.panY) < 0.01
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              transform.zoom > 1.01 ||
              Math.abs(transform.panX) >= 0.01 ||
              Math.abs(transform.panY) >= 0.01
                ? 'bg-[#09090B] text-white border-[#09090B] hover:bg-[#27272A]'
                : 'bg-white text-[#71717A] border-[#E4E4E7] opacity-60 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.cropStage.reset}</span>
          </button>

          <button
            type="button"
            onClick={onOpenFilePicker}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#09090B] bg-white border border-[#E4E4E7] rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.cropStage.changePhoto}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
