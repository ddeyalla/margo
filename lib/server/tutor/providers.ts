import { CODEX_DEFAULT_MODEL } from "@/lib/shared/models";
import type { ProviderId, ProviderInfo } from "@/lib/shared/types";
import { api } from "./api";
import { claude } from "./claude";
import { codex } from "./codex";
import type { Provider } from "./types";

/** Every tutor the app can use, in the order the default is picked. */
export const PROVIDERS: Record<ProviderId, Provider> = { codex, claude, api };
export const PROVIDER_ORDER: ProviderId[] = ["codex", "claude", "api"];

/** The model a tutor runs: the one the reader chose, else the app's pick for that tutor, else the tutor's own default. */
export const modelFor = (chosen: Partial<Record<ProviderId, string>>, id: ProviderId): string | null =>
  chosen[id] ?? (id === "codex" ? CODEX_DEFAULT_MODEL : null);

export const isProviderId = (value: unknown): value is ProviderId =>
  typeof value === "string" && Object.hasOwn(PROVIDERS, value);

/** Probing spawns CLIs, so results are kept briefly. The cache lives on globalThis because dev bundles each route separately. */
const PROBE_TTL_MS = 60_000;
const cache = ((globalThis as { [key: symbol]: unknown })[Symbol.for("margo.provider-probes")] ??= {
  at: 0,
  value: null as Promise<ProviderInfo[]> | null,
}) as { at: number; value: Promise<ProviderInfo[]> | null };

const probeOne = async (id: ProviderId): Promise<ProviderInfo> => {
  const { label } = PROVIDERS[id];
  try {
    return { id, label, ...(await PROVIDERS[id].probe()) };
  } catch {
    return { id, label, status: "unavailable", detail: "Could not check this provider.", version: null };
  }
};

/** One tutor's state. A fresh full probe answers from its cache; otherwise only this tutor's CLI is spawned. */
export const probeProvider = async (id: ProviderId): Promise<ProviderInfo> => {
  if (cache.value && Date.now() - cache.at < PROBE_TTL_MS) {
    const known = (await cache.value).find((info) => info.id === id);
    if (known) return known;
  }
  return probeOne(id);
};

export const probeProviders = (fresh = false): Promise<ProviderInfo[]> => {
  if (!fresh && cache.value && Date.now() - cache.at < PROBE_TTL_MS) return cache.value;
  cache.at = Date.now();
  cache.value = Promise.all(PROVIDER_ORDER.map(probeOne));
  return cache.value;
};

/* Start the probe when the Next server first loads this module, so the first request finds a result that is ready or in flight.
   Next sets NEXT_RUNTIME in its server code only. The standalone MCP server and the scripts import this module too,
   and they must not spawn the CLIs. It does not run in tests or in the build either. */
if (
  process.env.NEXT_RUNTIME === "nodejs" &&
  process.env.VITEST === undefined &&
  process.env.NODE_ENV !== "test" &&
  process.env.NEXT_PHASE !== "phase-production-build"
) {
  void probeProviders();
}
