import { expect, test } from "bun:test";
import { assessLocalModel, localInferenceRuntime } from "./localInference";

test("does not recommend a model when device hardware facts are unknown", () => {
  const result = assessLocalModel({ platform: "android", androidApi: 34, abi: null, totalMemoryMb: null, availableMemoryMb: null, freeStorageMb: null });
  expect(result.eligibleToAttempt).toBe(false);
  expect(result.missingFacts).toContain("RAM total");
  expect(result.missingFacts).toContain("armazenamento livre");
});

test("does not recommend the Android local model on API 25 devices", () => {
  const result = assessLocalModel({ platform: "android", androidApi: 25, abi: "arm64-v8a", totalMemoryMb: 4096, availableMemoryMb: 3072, freeStorageMb: 4096 });
  expect(result.eligibleToAttempt).toBe(false);
  expect(result.reasons.join(" ")).toContain("Android API 28");
});

test("marks only preliminary hardware-compatible Android devices as candidates", () => {
  const result = assessLocalModel({ platform: "android", androidApi: 34, abi: "arm64-v8a", totalMemoryMb: 6144, availableMemoryMb: 3072, freeStorageMb: 4096 });
  expect(result.eligibleToAttempt).toBe(true);
  expect(result.reasons.join(" ")).toContain("validar runtime");
});

test("does not claim a native inference runtime is available", async () => {
  const status = await localInferenceRuntime.getStatus();
  expect(status.available).toBe(false);
  await expect(localInferenceRuntime.generate("teste")).rejects.toThrow("não integrado");
});

test("blocks a model attempt when current free RAM is below the initial threshold", () => {
  const result = assessLocalModel({ platform: "android", androidApi: 34, abi: "arm64-v8a", totalMemoryMb: 6144, availableMemoryMb: 1024, freeStorageMb: 4096 });
  expect(result.eligibleToAttempt).toBe(false);
  expect(result.reasons.join(" ")).toContain("RAM disponível abaixo");
});
