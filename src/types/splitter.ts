export type SplitMode = 'carousel' | 'grid';

export type TileCount = 3 | 6 | 9;

export type TileAspect = '1:1' | '4:5';

export type FitMode = 'cover' | 'contain';

export type ExportFormat = 'png' | 'jpeg';

export type ExportResolution = 1080 | 2160;

export interface CropTransform {
  zoom: number; // >= 1
  panX: number; // normalized [-1, 1]
  panY: number; // normalized [-1, 1]
}

export interface GridDimensions {
  cols: number;
  rows: number;
  tileRatio: number; // width / height
  frameAspect: number; // total width / total height
}

export interface GeneratedTile {
  id: string;
  visualIndex: number; // 1-based left-to-right, top-to-bottom
  publishOrder: number; // 1-based recommended posting order
  row: number;
  col: number;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
  filename: string;
}

export interface SamplePhoto {
  id: string;
  title: string;
  category: string;
  src: string;
}
