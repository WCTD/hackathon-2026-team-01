import { Wllama } from "@wllama/wllama";
import wasmUrl from "@wllama/wllama/esm/wasm/wllama.wasm?url";
import type { Drafter } from "../core/tutor";
import { ADAPTER_BYTES, ADAPTER_SHA256, DISPLAY_NAME, WEIGHTS, generationOptions, tutorMessages, weightUrl, type Precision } from "./contract";
import type { DeviceProfile } from "./device";

export type ModelProgress = { stage: string; percent?: number };
export interface LoadedTutor { drafter: Drafter; engine: string; close(): Promise<void> }

async function verifiedAdapter(signal: AbortSignal) {
  const parts = await Promise.all([1, 2].map(async (part) => {
    const response = await fetch(`${import.meta.env.BASE_URL}models/kreationale-${ADAPTER_SHA256.slice(0, 8)}/adapter-${part}.bin`, { signal, cache: "force-cache", credentials: "omit" });
    if (!response.ok) throw new Error("The trained adapter could not be downloaded.");
    return response.blob();
  }));
  const blob = new Blob(parts);
  if (blob.size !== ADAPTER_BYTES) throw new Error("The adapter download is incomplete. No model was started.");
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
  if (Array.from(digest, (n) => n.toString(16).padStart(2, "0")).join("") !== ADAPTER_SHA256) throw new Error("Adapter verification failed. No model was started.");
  return blob;
}

export async function loadBrowserTutor(profile: DeviceProfile, precision: Precision, signal: AbortSignal, update: (progress: ModelProgress) => void): Promise<LoadedTutor> {
  if (!profile.capable) throw new Error("Local inference needs a secure browser with WebAssembly.");
  update({ stage: "Verifying the trained adapter" });
  const adapter = await verifiedAdapter(signal);
  signal.throwIfAborted();
  const runtime = () => new Wllama({ default: wasmUrl }, { allowOffline: true, suppressNativeLog: true, logger: { debug() {}, log() {}, warn() {}, error() {} } });
  let llm = runtime();
  let released = false;
  const close = async () => { if (!released) { released = true; await llm.exit().catch(() => undefined); } };
  try {
    update({ stage: "Opening cached weights or downloading", percent: 0 });
    const model = await llm.modelManager.getModelOrDownload({ url: weightUrl(precision) }, {
      signal, connections: 2, retries: 2,
      progressCallback: ({ loaded, total }) => update({ stage: "Loading quantized weights", percent: Math.min(100, Math.floor(100 * loaded / (total || WEIGHTS[precision].bytes))) }),
    });
    signal.throwIfAborted();
    const blobs = await model.open();
    if (blobs.reduce((n, file) => n + file.size, 0) !== WEIGHTS[precision].bytes) throw new Error("The pinned weights are incomplete. No model was started.");
    const load = async (gpu: boolean) => {
      update({ stage: gpu ? "Starting the adapter on WebGPU" : "Starting the adapter on WebAssembly" });
      await llm.loadModel(blobs, {
        n_ctx: 1024, n_batch: 128, n_ubatch: 64, n_threads: profile.threads, n_gpu_layers: gpu ? 99 : 0,
        lora_adapters: [{ blob: adapter, scale: 1 }], lora_init_without_apply: false,
        warmup: false, jinja: true, reasoning: false, default_template_kwargs: { enable_thinking: false },
      });
    };
    let gpu = profile.gpu;
    try { await load(gpu); } catch (error) {
      if (!gpu || signal.aborted) throw error;
      await llm.exit().catch(() => undefined);
      llm = runtime(); gpu = false; await load(false);
    }
    signal.throwIfAborted();
    return {
      engine: gpu ? "WebGPU" : "WebAssembly", close,
      drafter: {
        name: `${DISPLAY_NAME} / ${precision} / device`,
        async draft(input) {
          if (released || !llm.isModelLoaded()) throw new Error("The adapter is no longer loaded.");
          const response = await llm.createChatCompletion({ ...generationOptions(), messages: tutorMessages(input), abortSignal: AbortSignal.timeout(90_000) });
          const content = response.choices[0]?.message.content?.trim();
          if (!content) throw new Error("The trained tutor did not return a draft.");
          return content;
        },
      },
    };
  } catch (error) { await close(); throw error; }
}
