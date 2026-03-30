import { createStore } from "zustand/vanilla";
import type { Detection, DetectionsState } from "../types/detections.types";
import { DetectionClass } from "../types/detections.types";

const vanillaDetectionsStore = createStore<DetectionsState>((set, get) => ({
  detections: new Map<string, Detection>(),
  isAnalyzing: false,
 
  setIsAnalyzing: (isAnalyzing: boolean) => {
    set({ isAnalyzing });
  },

  addDetection: (detection: Detection) => {
    set((state) => {
      const newMap = new Map(state.detections);
      newMap.set(detection.id, detection);
      return { detections: newMap };
    });
  },

  setDetections: (detections: Detection[]) => {
    set(() => {
      const newMap = new Map<string, Detection>();
      detections.forEach((d) => newMap.set(d.id, d));
      return { detections: newMap };
    });
  },

  updateDetection: (id: string, updates: Partial<Detection>) => {
    set((state) => {
      const detection = state.detections.get(id);
      if (!detection) return state;

      const newMap = new Map(state.detections);
      newMap.set(id, { ...detection, ...updates });
      return { detections: newMap };
    });
  },

  removeDetection: (id: string) => {
    set((state) => {
      const newMap = new Map(state.detections);
      newMap.delete(id);
      return { detections: newMap };
    });
  },

  clearDetections: () => {
    set({ detections: new Map<string, Detection>() });
  },

  getDetectionCounts: () => {
    const counts = {} as Record<DetectionClass, number>;
    Object.values(DetectionClass).forEach((cls) => {
      counts[cls] = 0;
    });

    const { detections } = get();
    for (const detection of detections.values()) {
      if (counts[detection.class] !== undefined) {
        counts[detection.class]++;
      }
    }
    return counts;
  },
}));

export const detectionsStore = {
  ...vanillaDetectionsStore,
  subscribe: (fn: (value: DetectionsState) => void) => {
    fn(vanillaDetectionsStore.getState());
    return vanillaDetectionsStore.subscribe(fn);
  },
};
