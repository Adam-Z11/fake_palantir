import type * as ort from 'onnxruntime-web/webgpu';

/**
 * Military Object Recognition ONNX Engine Types
 */

/**
 * Interface for ONNX Tensors that support explicit memory disposal.
 * Crucial for WebGPU environments where memory leaks are dangerous.
 */
export interface DisposableTensor extends ort.Tensor {
  dispose(): void;
}

/**
 * Engine status flags for state tracking
 */
export enum EngineStatus {
  IDLE = 'idle',
  INITIALIZING = 'initializing',
  READY = 'ready',
  ERROR = 'error'
}

/**
 * ONNX Inference Session Configurations
 */
export interface SessionConfig {
  modelPath: string;
  wasmPath?: string;
  executionProviders: ('webgpu' | 'wasm' | 'cpu')[];
}

/**
 * Custom error class for ONNX Engine failures
 */
export class OnnxEngineError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(`[OnnxEngine] ${message}`);
    this.name = 'OnnxEngineError';
  }
}

/**
 * Expected shape and metadata for the YOLO11 model input
 */
export interface ModelMetadata {
  inputSize: number;
  channels: number;
  inputName: string;
  outputName: string;
}
