import RBush from "rbush";
import type { RawDetection } from "../types/map-analyzer.schema";

/**
 * Interface for RBush spatial index.
 */
interface RBBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  detection: RawDetection;
}

/**
 * Parsing model output tensor with layout heuristics.
 */
export function parseModelOutput(
  output: Float32Array,
  scaleX: number,
  scaleY: number,
  tileX: number,
  tileY: number,
  numClasses: number,
  confidenceThreshold: number,
  paddingX?: number,
  paddingY?: number,
  scale?: number,
): RawDetection[] {
  const numAnchors = 8400; // Static for YOLOv8/v11 640x640
  const detections: RawDetection[] = [];

  const stride = output.length / numAnchors;
  const isChannelFirst = stride < 100;

  const pX = paddingX || 0;
  const pY = paddingY || 0;
  const s = scale || 1.0;

  for (let i = 0; i < numAnchors; i++) {
    const anchor = extractAnchor(
      output,
      i,
      numAnchors,
      numClasses,
      isChannelFirst,
      stride,
    );
    const conf = anchor.score > 1 ? sigmoid(anchor.score) : anchor.score;

    if (conf > confidenceThreshold) {
      detections.push({
        bbox: [
          (anchor.cx - pX) * s + tileX,
          (anchor.cy - pY) * s + tileY,
          anchor.w * s,
          anchor.h * s,
        ],
        score: conf,
        classIndex: anchor.classIndex,
      });
    }
  }

  return detections;
}

/**
 * Accelerated Non-Maximum Suppression using R-Tree (RBush).
 * Time Complexity: approx O(N log N)
 */
export function globalNms(
  detections: RawDetection[],
  iouThreshold: number,
): RawDetection[] {
  if (detections.length === 0) return [];

  const tree = new RBush<RBBox>();
  const rbboxes: RBBox[] = detections.map((det) => {
    const [cx, cy, w, h] = det.bbox;
    return {
      minX: cx - w / 2,
      minY: cy - h / 2,
      maxX: cx + w / 2,
      maxY: cy + h / 2,
      detection: det,
    };
  });

  tree.load(rbboxes);

  const sorted = [...rbboxes].sort(
    (a, b) => b.detection.score - a.detection.score,
  );
  const kept: RawDetection[] = [];
  const removed = new Set<RawDetection>();

  for (const item of sorted) {
    if (removed.has(item.detection)) continue;

    kept.push(item.detection);

    const candidates = tree.search(item);

    for (const cand of candidates) {
      if (cand.detection === item.detection || removed.has(cand.detection))
        continue;

      const iou = calculateIoU(item.detection.bbox, cand.detection.bbox);
      if (iou > iouThreshold) {
        removed.add(cand.detection);
        tree.remove(cand);
      }
    }
  }

  return kept;
}

/**
 * Optimized tiled preprocessing.
 * Uses Uint32Array and bitwise operations for faster channel extraction (R, G, B).
 * Layout: NCHW (Batch, Channel, Height, Width) - required by YOLO.
 */
export function preprocessBatchedTiles(
  tiles: (HTMLCanvasElement | OffscreenCanvas)[],
  targetSize: number,
): { data: Float32Array; meta: Array<{ pX: number; pY: number; s: number }> } {
  const batchSize = tiles.length;
  const area = targetSize * targetSize;
  const batchData = new Float32Array(batchSize * 3 * area);
  const metadata: Array<{ pX: number; pY: number; s: number }> = [];

  const offscreen = new OffscreenCanvas(targetSize, targetSize);
  const ctx = offscreen.getContext("2d", {
    alpha: false,
    willReadFrequently: true,
  });

  if (!ctx) throw new Error("Canvas context unavailable");

  for (let bIdx = 0; bIdx < batchSize; bIdx++) {
    const tile = tiles[bIdx];

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, targetSize, targetSize);

    const scale = Math.min(targetSize / tile.width, targetSize / tile.height);
    const nw = tile.width * scale;
    const nh = tile.height * scale;
    const offX = (targetSize - nw) / 2;
    const offY = (targetSize - nh) / 2;

    ctx.drawImage(tile, offX, offY, nw, nh);

    metadata.push({ pX: offX, pY: offY, s: 1 / scale });

    const { data } = ctx.getImageData(0, 0, targetSize, targetSize);

    const rOffset = bIdx * 3 * area;
    const gOffset = rOffset + area;
    const bOffset = gOffset + area;

    for (let i = 0; i < area; i++) {
      const i4 = i << 2;
      batchData[rOffset + i] = data[i4] / 255.0; // R
      batchData[gOffset + i] = data[i4 + 1] / 255.0; // G
      batchData[bOffset + i] = data[i4 + 2] / 255.0; // B
    }
  }

  return { data: batchData, meta: metadata };
}

/**
 * Helper to generate tile grid.
 */
export function generateTileCoords(
  vWidth: number,
  vHeight: number,
  tileSize: number,
  overlap: number,
): Array<{ x: number; y: number; w: number; h: number }> {
  const coords = [];
  const stride = tileSize - overlap;

  for (let y = 0; y < vHeight; y += stride) {
    for (let x = 0; x < vWidth; x += stride) {
      coords.push({
        x,
        y,
        w: Math.min(tileSize, vWidth - x),
        h: Math.min(tileSize, vHeight - y),
      });
      if (x + tileSize >= vWidth) break;
    }
    if (y + tileSize >= vHeight) break;
  }
  return coords;
}

function extractAnchor(
  output: Float32Array,
  i: number,
  numAnchors: number,
  numClasses: number,
  isChannelFirst: boolean,
  stride: number,
) {
  if (isChannelFirst) {
    const boxesAtStart = output[i] > 1.0 || stride < numClasses + 4;
    const boxOff = boxesAtStart ? 0 : numClasses;
    const clsOff = boxesAtStart ? 4 : 0;

    let maxScore = -1;
    let classIndex = -1;
    for (let c = 0; c < numClasses; c++) {
      const s = output[i + (clsOff + c) * numAnchors];
      if (s > maxScore) {
        maxScore = s;
        classIndex = c;
      }
    }

    return {
      cx: output[i + boxOff * numAnchors],
      cy: output[i + (boxOff + 1) * numAnchors],
      w: output[i + (boxOff + 2) * numAnchors],
      h: output[i + (boxOff + 3) * numAnchors],
      score: maxScore,
      classIndex,
    };
  }

  const base = i * stride;
  const boxesAtStart = output[base] > 1.0;
  const boxOff = boxesAtStart ? 0 : numClasses;
  const clsOff = boxesAtStart ? 4 : 0;

  let maxScore = -1;
  let classIndex = -1;
  for (let c = 0; c < numClasses; c++) {
    const s = output[base + clsOff + c];
    if (s > maxScore) {
      maxScore = s;
      classIndex = c;
    }
  }

  return {
    cx: output[base + boxOff],
    cy: output[base + boxOff + 1],
    w: output[base + boxOff + 2],
    h: output[base + boxOff + 3],
    score: maxScore,
    classIndex,
  };
}

function calculateIoU(box1: number[], box2: number[]): number {
  const [cx1, cy1, w1, h1] = box1;
  const [cx2, cy2, w2, h2] = box2;

  const x1 = Math.max(cx1 - w1 / 2, cx2 - w2 / 2);
  const y1 = Math.max(cy1 - h1 / 2, cy2 - h2 / 2);
  const x2 = Math.min(cx1 + w1 / 2, cx2 + w2 / 2);
  const y2 = Math.min(cy1 + h1 / 2, cy2 + h2 / 2);

  const interW = Math.max(0, x2 - x1);
  const interH = Math.max(0, y2 - y1);
  const interArea = interW * interH;
  const unionArea = w1 * h1 + w2 * h2 - interArea;

  return interArea / unionArea;
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}
