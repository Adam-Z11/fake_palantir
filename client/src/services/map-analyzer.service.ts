import type { Map as LeafletMap } from "leaflet";
import * as Comlink from "comlink";
import { detectionsStore } from "../stores/detections.store";
import { DetectionClass } from "../types/detections.types";
import { nanoid } from "nanoid";
import RBush from "rbush";
import { MapCaptureService } from "./map-capture.service";
// @ts-ignore
import MapWorker from "./map-analyzer.worker?worker";
import type { MapAnalyzerWorker } from "./map-analyzer.worker";

/**
 * Military Object Recognition - Map Analysis Service
 * Main thread orchestrator for the analysis worker.
 */
export class MapAnalyzerService {
  private static isAnalyzing = false;
  private static lastAnalyzeTime = 0;
  private static workerInstance: Comlink.Remote<MapAnalyzerWorker> | null =
    null;

  private static readonly CONFIG = {
    inputSize: 640,
    overlap: 80,
    confidenceThreshold: 0.6,
    iouThreshold: 0.45,
    maxDetections: 800,
    throttleMs: 150,
  };

  /**
   * Initializes the worker if not already present.
   */
  private static getWorker(): Comlink.Remote<MapAnalyzerWorker> {
    if (!this.workerInstance) {
      const worker = new MapWorker();
      this.workerInstance = Comlink.wrap<MapAnalyzerWorker>(worker);
    }
    return this.workerInstance;
  }

  /**
   * Main entry point for viewport analysis.
   */
  public static async analyzeViewport(
    mapInstance: LeafletMap,
    mapContainer: HTMLElement,
  ): Promise<void> {
    const now = Date.now();
    if (this.isAnalyzing || now - this.lastAnalyzeTime < this.CONFIG.throttleMs)
      return;

    this.isAnalyzing = true;
    this.lastAnalyzeTime = now;
    detectionsStore.getState().setIsAnalyzing(true);

    try {
      const rect = mapContainer.getBoundingClientRect();
      const bitmap = await MapCaptureService.capture(mapContainer, rect);
      if (!bitmap) return;

      const boundsSnapshot = {
        zoom: mapInstance.getZoom(),
        bounds: mapInstance.getBounds(),
        size: mapInstance.getSize(),
      };

      const worker = this.getWorker();

      const rawResults = await worker.analyze(
        Comlink.transfer(bitmap, [bitmap]),
        this.CONFIG,
      );

      this.updateDetections(rawResults, boundsSnapshot);
    } catch (error) {
      console.error("[MapAnalyzer] Worker Analysis Error:", error);
    } finally {
      this.isAnalyzing = false;
      detectionsStore.getState().setIsAnalyzing(false);
    }
  }

  /**
   * Spatial Tracking - and now with Lat/Lng Anchoring
   */
  private static updateDetections(raw: any[], snapshot: any): void {
    const prevStore = detectionsStore.getState();
    const prevList = Array.from(prevStore.detections.values());

    const tree = new RBush<{
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
      id: string;
      cls: string;
    }>();

    tree.load(
      prevList.map((p) => ({
        minX: p.bbox.x,
        minY: p.bbox.y,
        maxX: p.bbox.x + p.bbox.width,
        maxY: p.bbox.y + p.bbox.height,
        id: p.id,
        cls: p.class,
      })),
    );

    const now = Date.now();
    const usedIds = new Set<string>();
    const classes = Object.values(DetectionClass);

    const { bounds, size } = snapshot;
    const nw = bounds.getNorthWest();
    const se = bounds.getSouthEast();

    const updated = raw.map((det) => {
      const cls = classes[det.classIndex] || DetectionClass.SMALL_VEHICLE;
      const [cx, cy, w, h] = det.bbox;
      const x = cx - w / 2;
      const y = cy - h / 2;

      const latRange = nw.lat - se.lat;
      const lngRange = se.lng - nw.lng;

      const getLatLng = (px: number, py: number) => ({
        lat: nw.lat - (py / size.y) * latRange,
        lng: nw.lng + (px / size.x) * lngRange,
      });

      const tlGeog = getLatLng(x, y);
      const brGeog = getLatLng(x + w, y + h);
      const centerGeog = getLatLng(cx, cy);

      const currentBbox = {
        x,
        y,
        width: w,
        height: h,
        geo: {
          lat: centerGeog.lat,
          lng: centerGeog.lng,
          tl: { lat: tlGeog.lat, lng: tlGeog.lng },
          br: { lat: brGeog.lat, lng: brGeog.lng },
        },
      };

      const searchRadius = 40;
      const neighbors = tree.search({
        minX: x - searchRadius,
        minY: y - searchRadius,
        maxX: x + w + searchRadius,
        maxY: y + h + searchRadius,
      });

      const match = neighbors.find((n) => n.cls === cls && !usedIds.has(n.id));
      const finalId = match ? match.id : nanoid(10);

      if (finalId) usedIds.add(finalId);

      return {
        id: finalId,
        class: cls,
        confidence: det.score,
        bbox: currentBbox,
        timestamp: now,
      };
    });

    detectionsStore.getState().setDetections(updated);
  }
}
