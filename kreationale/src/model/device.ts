import type { Precision } from "./contract";

export interface DeviceProfile {
  capable: boolean;
  gpu: boolean;
  threads: number;
  precision: Precision;
  constrained: boolean;
}

export function chooseProfile(facts: { supported: boolean; gpu: boolean; memory?: number; cores: number; free?: number; saveData?: boolean; isolated: boolean }): DeviceProfile {
  const constrained = (facts.memory !== undefined && facts.memory < 4) || (facts.free !== undefined && facts.free < 1_500_000_000);
  const quality = facts.gpu && !constrained && !facts.saveData && (facts.memory === undefined || facts.memory >= 8) && facts.cores >= 6;
  return {
    capable: facts.supported, gpu: facts.gpu,
    threads: facts.isolated ? Math.max(1, Math.min(6, Math.floor(facts.cores / 2))) : 1,
    precision: quality ? "Q5_K_M" : "Q4_K_M", constrained,
  };
}

export async function inspectDevice(): Promise<DeviceProfile> {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
    gpu?: { requestAdapter: () => Promise<{ limits: { maxStorageBufferBindingSize: number } } | null> };
  };
  const [adapter, storage] = await Promise.all([nav.gpu?.requestAdapter().catch(() => null), nav.storage?.estimate().catch(() => undefined)]);
  return chooseProfile({
    supported: isSecureContext && typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && !!crypto.subtle,
    gpu: !!adapter && adapter.limits.maxStorageBufferBindingSize >= 128 * 1024 * 1024,
    cores: nav.hardwareConcurrency || 2, memory: nav.deviceMemory, isolated: crossOriginIsolated,
    free: storage?.quota === undefined ? undefined : storage.quota - (storage.usage ?? 0), saveData: nav.connection?.saveData,
  });
}
