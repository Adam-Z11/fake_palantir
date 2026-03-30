import { z } from "zod";

export const RawDetectionSchema = z.object({
  bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  score: z.number().min(0).max(1),
  classIndex: z.number().int().nonnegative(),
});

export const MapAnalyzerConfigSchema = z.object({
  inputSize: z.number().int().positive(),
  overlap: z.number().int().nonnegative(),
  confidenceThreshold: z.number().min(0).max(1),
  iouThreshold: z.number().min(0).max(1),
  maxDetections: z.number().int().positive(),
});

export type RawDetection = z.infer<typeof RawDetectionSchema>;
export type MapAnalyzerConfig = z.infer<typeof MapAnalyzerConfigSchema>;
