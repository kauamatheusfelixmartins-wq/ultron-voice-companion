import type { OnlineBrainConfig } from "./onlineBrain";

let activeConfig: OnlineBrainConfig | null = null;

/** Keeps credentials in memory only; callers must never write the token to ordinary storage. */
export function setOnlineBrainConfig(config: OnlineBrainConfig | null): void {
  activeConfig = config;
}

export function getOnlineBrainConfig(): OnlineBrainConfig | null {
  return activeConfig;
}
