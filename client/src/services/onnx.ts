import * as ort from "onnxruntime-web/webgpu";
import {
  OnnxEngineError,
  EngineStatus,
  type DisposableTensor,
  type SessionConfig,
  type ModelMetadata,
} from "../types/onnx.types";

/**
 * Military Object Recognition ONNX Engine
 * Purpose: Handles WebGPU/WASM accelerated inference for real-time aerial analysis.
 */
export class OnnxEngine {
  private session: ort.InferenceSession | null = null;
  private status: EngineStatus = EngineStatus.IDLE;

  private readonly metadata: ModelMetadata = {
    inputSize: 640,
    channels: 3,
    inputName: "images",
    outputName: "output0",
  };

  /**
   * Computed getter for external consumers to check readiness.
   */
  public get isReady(): boolean {
    return this.status === EngineStatus.READY;
  }

  /**
   * Initializes the ONNX Runtime session.
   */
  public async initialize(
    config: SessionConfig = {
      modelPath: "/dota.aerial_images.onnx",
      wasmPath: "/ort/",
      executionProviders: ["webgpu", "wasm"],
    },
  ): Promise<void> {
    if (
      this.status === EngineStatus.READY ||
      this.status === EngineStatus.INITIALIZING
    )
      return;

    this.status = EngineStatus.INITIALIZING;

    try {
      this.setupWasmPaths(config.wasmPath);

      this.session = await ort.InferenceSession.create(config.modelPath, {
        executionProviders: config.executionProviders,
      });

      this.status = EngineStatus.READY;
    } catch (error: unknown) {
      this.status = EngineStatus.ERROR;
      this.handleError("Failed to initialize ONNX session", error);
    }
  }

  /**
   * Runs model inference on normalized Float32Array pixel data.
   * Supports batching for increased throughput.
   */
  public async analyze(
    input: Float32Array,
    batchSize: number = 1,
  ): Promise<ort.InferenceSession.ReturnType | null> {
    if (!this.session) {
      this.logWarning("Inference requested before initialization");
      return null;
    }

    const inputTensor = this.createInputTensor(input, batchSize);
    const inputName = this.session.inputNames[0] || this.metadata.inputName;

    try {
      return await this.session.run({ [inputName]: inputTensor });
    } catch (error: unknown) {
      this.handleError("Inference pipeline execution failed", error);
      return null;
    } finally {
      this.safeDispose(inputTensor);
    }
  }

  /**
   * Batch disposal of inference result tensors.
   */
  public disposeResults(results: ort.InferenceSession.ReturnType): void {
    Object.values(results).forEach((tensor) => this.safeDispose(tensor));
  }

  /**
   * Internal WASM configuration.
   */
  private setupWasmPaths(path?: string): void {
    if (!path) return;

    ort.env.wasm.wasmPaths = path;

    ort.env.wasm.proxy = true;

    if (typeof navigator !== "undefined" && navigator.hardwareConcurrency) {
      ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency);
    } else {
      ort.env.wasm.numThreads = 4;
    }
  }

  /**
   * Encapsulates tensor creation logic for batched inference.
   */
  private createInputTensor(data: Float32Array, batchSize: number): ort.Tensor {
    const { channels, inputSize } = this.metadata;
    return new ort.Tensor("float32", data, [
      batchSize,
      channels,
      inputSize,
      inputSize,
    ]);
  }

  /**
   * Safe disposal of ONNX tensors to prevent WebGPU memory leaks.
   */
  private safeDispose(tensor: ort.Tensor | null): void {
    if (!tensor) return;

    if (this.isDisposable(tensor)) {
      tensor.dispose();
    }
  }

  /**
   * Explicit type guard for disposable tensors.
   */
  private isDisposable(tensor: ort.Tensor): tensor is DisposableTensor {
    return "dispose" in tensor && typeof (tensor as any).dispose === "function";
  }

  private handleError(message: string, cause: unknown): void {
    const error = new OnnxEngineError(message, cause);
    console.error(error.message, error.cause);
  }

  private logWarning(msg: string): void {
    console.warn(`[OnnxEngine] ${msg}`);
  }
}

export const engine = new OnnxEngine();
