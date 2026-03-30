import * as Comlink from "comlink";
import { engine } from "./onnx";
import {
  generateTileCoords,
  preprocessBatchedTiles,
  parseModelOutput,
  globalNms,
} from "./map-analyzer.utils";
import type { RawDetection } from "../types/map-analyzer.schema";

/**
 * Map Analyzer Worker Logic
 * Handles tiling, inference and NMS off-main-thread.
 */
export class MapAnalyzerWorker {
  private isInitialized = false;

  public async init(): Promise<void> {
    if (this.isInitialized) return;
    await engine.initialize();
    this.isInitialized = true;
  }

  /**
   * Processes a viewport image bitmap.
   */
  public async analyze(
    viewportBitmap: ImageBitmap,
    config: {
      inputSize: number;
      overlap: number;
      confidenceThreshold: number;
      iouThreshold: number;
    },
  ): Promise<RawDetection[]> {
    if (!this.isInitialized) await this.init();

    const { width, height } = viewportBitmap;
    const tileSize = 640;
    const tileCoords = generateTileCoords(
      width,
      height,
      tileSize,
      config.overlap,
    );

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Worker canvas context unavailable");
    ctx.drawImage(viewportBitmap, 0, 0);

    const allRawResults: RawDetection[] = [];

    const BATCH_SIZE = 1;

    for (let i = 0; i < tileCoords.length; i += BATCH_SIZE) {
      const currentBatch = tileCoords.slice(i, i + BATCH_SIZE);
      const batchTiles: OffscreenCanvas[] = [];

      for (const coord of currentBatch) {
        const tileCanvas = new OffscreenCanvas(coord.w, coord.h);
        const tCtx = tileCanvas.getContext("2d", { alpha: false });
        if (!tCtx) continue;
        tCtx.drawImage(
          canvas,
          coord.x,
          coord.y,
          coord.w,
          coord.h,
          0,
          0,
          coord.w,
          coord.h,
        );
        batchTiles.push(tileCanvas);
      }

      if (batchTiles.length === 0) continue;

      const { data, meta } = preprocessBatchedTiles(
        batchTiles,
        config.inputSize,
      );

      const inferenceOutputs = await engine.analyze(data, batchTiles.length);
      if (!inferenceOutputs) continue;

      const outputKey = Object.keys(inferenceOutputs)[0];
      const modelData = inferenceOutputs[outputKey].data as Float32Array;

      const numPoints = 8400;
      const stride = modelData.length / (batchTiles.length * numPoints);
      const pointsPerTile = numPoints * stride;

      currentBatch.forEach((coord, bIdx) => {
        const tileOutput = modelData.slice(
          bIdx * pointsPerTile,
          (bIdx + 1) * pointsPerTile,
        );
        const { pX, pY, s } = meta[bIdx];

        const results = parseModelOutput(
          tileOutput,
          coord.w / config.inputSize,
          coord.h / config.inputSize,
          coord.x,
          coord.y,
          15,
          config.confidenceThreshold,
          pX,
          pY,
          s,
        );
        allRawResults.push(...results);
      });

      engine.disposeResults(inferenceOutputs);
    }

    console.log(`[Worker] Raw detections found: ${allRawResults.length}`);

    return globalNms(allRawResults, config.iouThreshold);
  }
}

Comlink.expose(new MapAnalyzerWorker());
