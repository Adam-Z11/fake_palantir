export enum DetectionClass {
  PLANE = "plane", // 0
  SHIP = "ship", // 1
  STORAGE_TANK = "storage-tank", // 2
  BASEBALL_DIAMOND = "baseball-diamond", // 3
  TENNIS_COURT = "tennis-court", // 4
  BASKETBALL_COURT = "basketball-court", // 5
  GROUND_TRACK_FIELD = "ground-track-field", // 6
  HARBOR = "harbor", // 7
  BRIDGE = "bridge", // 8
  LARGE_VEHICLE = "large-vehicle", // 9
  SMALL_VEHICLE = "small-vehicle", // 10
  HELICOPTER = "helicopter", // 11
  ROUNDABOUT = "roundabout", // 12
  SOCCER_BALL_FIELD = "soccer-ball-field", // 13
  SWIMMING_POOL = "swimming-pool", // 14
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  geo?: {
    lat: number;
    lng: number;
    width_m?: number;
    height_m?: number;
    tl: { lat: number; lng: number };
    br: { lat: number; lng: number };
  };
}

export interface Detection {
  id: string;
  class: DetectionClass;
  confidence: number;
  bbox: BoundingBox;
  timestamp: number;
}

export interface DetectionsState {
  detections: Map<string, Detection>;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  addDetection: (detection: Detection) => void;
  setDetections: (detections: Detection[]) => void;
  updateDetection: (id: string, updates: Partial<Detection>) => void;
  removeDetection: (id: string) => void;
  clearDetections: () => void;
  getDetectionCounts: () => Record<DetectionClass, number>;
}
