export interface RawDetection {
  bbox: [number, number, number, number];
  score: number;
  classIndex: number;
}

export interface MapAnalyzerConfig {
  inputSize: number;
  overlap: number;
  confidenceThreshold: number;
  iouThreshold: number;
  maxDetections: number;
}

export interface ViewportRect {
  width: number;
  height: number;
  top: number;
  left: number;
}
