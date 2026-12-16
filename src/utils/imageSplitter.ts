import JSZip from 'jszip';
import {
  CropTransform,
  ExportFormat,
  ExportResolution,
  FitMode,
  GeneratedTile,
  GridDimensions,
  SplitMode,
  TileAspect,
  TileCount,
} from '../types/splitter';

export function getGridDimensions(
  mode: SplitMode,
  tileCount: TileCount,
  tileAspect: TileAspect
): GridDimensions {
  const tileRatio = tileAspect === '1:1' ? 1 : 4 / 5;
  const cols = mode === 'carousel' ? tileCount : 3;
  const rows = mode === 'carousel' ? 1 : Math.max(1, Math.round(tileCount / 3));
  const frameAspect = (cols * tileRatio) / rows;
  return { cols, rows, tileRatio, frameAspect };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
    img.src = src;
  });
}

export function computeImagePlacement(
  imgW: number,
  imgH: number,
  frameW: number,
  frameH: number,
  transform: CropTransform,
  fitMode: FitMode
) {
  const baseScale =
    fitMode === 'cover'
      ? Math.max(frameW / imgW, frameH / imgH)
      : Math.min(frameW / imgW, frameH / imgH);

  const scale = baseScale * transform.zoom;
  const drawW = imgW * scale;
  const drawH = imgH * scale;

  const maxPanX = Math.max(0, (drawW - frameW) / 2);
  const maxPanY = Math.max(0, (drawH - frameH) / 2);

  const offsetX = (frameW - drawW) / 2 + transform.panX * maxPanX;
  const offsetY = (frameH - drawH) / 2 + transform.panY * maxPanY;

  return { drawW, drawH, offsetX, offsetY, maxPanX, maxPanY };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('BLOB_CREATION_FAILED'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function generateSplitTiles(params: {
  image: HTMLImageElement;
  mode: SplitMode;
  tileCount: TileCount;
  tileAspect: TileAspect;
  fitMode: FitMode;
  bgColor: string;
  transform: CropTransform;
  resolution: ExportResolution;
  format: ExportFormat;
}): Promise<GeneratedTile[]> {
  const {
    image,
    mode,
    tileCount,
    tileAspect,
    fitMode,
    bgColor,
    transform,
    resolution,
    format,
  } = params;

  const { cols, rows, tileRatio } = getGridDimensions(mode, tileCount, tileAspect);

  const tileOutW = resolution;
  const tileOutH = Math.round(tileOutW / tileRatio);
  const totalW = cols * tileOutW;
  const totalH = rows * tileOutH;

  const { drawW, drawH, offsetX, offsetY } = computeImagePlacement(
    image.naturalWidth,
    image.naturalHeight,
    totalW,
    totalH,
    transform,
    fitMode
  );

  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';
  const quality = format === 'png' ? 1 : 0.94;
  const totalTiles = cols * rows;

  const tiles: GeneratedTile[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const visualIndex = row * cols + col + 1;
      // For Instagram profile grids, you upload the bottom-right tile first so top-left lands last.
      // For carousels, you select left-to-right (1..N).
      const publishOrder =
        mode === 'grid' && rows > 1 ? totalTiles - visualIndex + 1 : visualIndex;

      const canvas = document.createElement('canvas');
      canvas.width = tileOutW;
      canvas.height = tileOutH;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('CANVAS_CONTEXT_FAILED');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (fitMode === 'contain' || format === 'jpeg') {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, tileOutW, tileOutH);
      }

      const dx = offsetX - col * tileOutW;
      const dy = offsetY - row * tileOutH;

      ctx.drawImage(image, dx, dy, drawW, drawH);

      const blob = await canvasToBlob(canvas, mimeType, quality);
      const dataUrl = URL.createObjectURL(blob);

      const orderStr = String(publishOrder).padStart(2, '0');
      const prefix = mode === 'carousel' ? 'carousel' : 'grid-upload-order';
      const filename = `${prefix}-${orderStr}.${ext}`;

      tiles.push({
        id: `${row}-${col}-${visualIndex}`,
        visualIndex,
        publishOrder,
        row,
        col,
        dataUrl,
        blob,
        width: tileOutW,
        height: tileOutH,
        filename,
      });
    }
  }

  return tiles;
}

export function triggerSingleDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadTilesAsZip(tiles: GeneratedTile[], mode: SplitMode) {
  const zip = new JSZip();
  const folderName = mode === 'carousel' ? 'carousel-slides' : 'profile-grid-tiles';
  const folder = zip.folder(folderName);
  if (!folder) {
    throw new Error('ZIP_FOLDER_FAILED');
  }

  const ordered = [...tiles].sort((a, b) => a.publishOrder - b.publishOrder);
  for (const tile of ordered) {
    folder.file(tile.filename, tile.blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  triggerSingleDownload(content, `${folderName}-${tiles.length}.zip`);
}
