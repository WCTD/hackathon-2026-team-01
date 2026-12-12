import { useEffect, useRef, useState } from "react";
import useSWRImmutable from "swr/immutable";
import type { LoadedTutor, ModelProgress } from "../model/browser";
import { ADAPTER_SHA256, downloadSize, type Precision } from "../model/contract";
import { inspectDevice } from "../model/device";

export function useDeviceTutor() {
  const { data: profile, error: probeError } = useSWRImmutable("local-tutor-capabilities", inspectDevice);
  const [preference, setPreference] = useState<"auto" | Precision>("auto");
  const precision = preference === "auto" ? profile?.precision ?? "Q4_K_M" : preference;
  const [progress, setProgress] = useState<ModelProgress | null>(null);
  const [loaded, setLoaded] = useState<LoadedTutor | null>(null);
  const [error, setError] = useState("");
  const live = useRef<LoadedTutor | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => { controller.current?.abort(); void live.current?.close(); }, []);
  async function load() {
    if (!profile?.capable || live.current || controller.current) return;
    const operation = new AbortController(); controller.current = operation;
    setError(""); setProgress({ stage: "Opening the local engine" });
    try {
      const { loadBrowserTutor } = await import("../model/browser");
      const model = await loadBrowserTutor(profile, precision, operation.signal, (value) => { if (!operation.signal.aborted) setProgress(value); });
      if (operation.signal.aborted) { await model.close(); return; }
      live.current = model; setLoaded(model);
    } catch (cause) {
      if (!operation.signal.aborted) setError(cause instanceof Error && /adapter|incomplete/i.test(cause.message) && cause.message.length < 140 ? cause.message : "Model loading failed. Check available storage and the connection, or choose another tutor mode.");
    } finally { if (controller.current === operation) { controller.current = null; setProgress(null); } }
  }
  async function unload() { const previous = live.current; live.current = null; setLoaded(null); await previous?.close(); }
  return { profile, precision, preference, setPreference, loaded, load, unload, progress, cancel: () => controller.current?.abort(), error: probeError ? "Device detection is unavailable. Choose another tutor mode." : error };
}

export function DeviceTutor({ model, busy, hosted }: { model: ReturnType<typeof useDeviceTutor>; busy: boolean; hosted: boolean }) {
  const { loaded, profile, precision, progress, error } = model;
  return <div className="device-model">
    <p className="model-label">Kreationale LoRA <span>1.7B</span></p>
    {loaded ? <>
      <p className="fine" role="status">Adapter ready. {precision}, {loaded.engine}. Messages stay on this device.</p>
      <button className="button" type="button" disabled={busy} onClick={() => void model.unload()}>Unload model</button>
    </> : progress ? <>
      <p role="status" className="fine">{progress.stage}{progress.percent === undefined ? "" : `: ${progress.percent}%`}</p>
      <progress max={100} value={progress.percent} aria-label={progress.stage} />
      <button className="button" type="button" onClick={model.cancel}>Cancel load</button>
    </> : <>
      <details>
        <summary>Weight precision: {model.preference === "auto" ? "Auto" : precision}</summary>
        <label className="sr-only" htmlFor="precision">Weight precision</label>
        <select id="precision" disabled={busy || !profile?.capable} value={model.preference} onChange={(e) => model.setPreference(e.target.value as typeof model.preference)}>
          <option value="auto">Automatic ({profile?.precision ?? "detecting"})</option><option value="Q5_K_M">Higher precision (Q5_K_M)</option><option value="Q4_K_M">Smaller download (Q4_K_M)</option>
        </select>
      </details>
      <p className="fine">{!profile ? "Checking this browser." : !profile.capable ? "Local inference needs a secure browser with WebAssembly." : `${downloadSize(precision)} on first use. Weights are cached when browser storage permits. Chats are not saved.`}</p>
      {profile?.constrained && <p className="fine">Limited memory or storage detected. {hosted ? "The hosted adapter avoids the download." : "Hint cards need no model download."}</p>}
      <button className="button primary" type="button" disabled={busy || !profile?.capable} onClick={() => void model.load()}>Load the AI tutor</button>
    </>}
    {error && <p role="alert">{error}</p>}
    <a className="fine" href={`${import.meta.env.BASE_URL}models/kreationale-${ADAPTER_SHA256.slice(0, 8)}/LFM-LICENSE.txt`}>Liquid AI model license</a>
  </div>;
}
