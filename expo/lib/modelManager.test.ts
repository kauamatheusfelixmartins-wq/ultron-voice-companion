import AsyncStorage from "@react-native-async-storage/async-storage";
import { beforeEach, expect, test } from "bun:test";
import { assessRegisteredModel, forgetRegisteredModel, listRegisteredModels, registerLocalModel } from "./modelManager";

beforeEach(async () => {
  await AsyncStorage.clear();
});

const model = {
  id: "qwen-test",
  candidateId: "qwen3-0.6b-instruct-q4",
  displayName: "Qwen3 0.6B local",
  fileUri: "file:///data/user/0/app/files/qwen3.gguf",
  fileSizeMb: 500,
  format: "GGUF" as const,
  licenseName: "Apache-2.0",
  licenseUrl: "https://www.apache.org/licenses/LICENSE-2.0",
  sourceUrl: "https://example.org/model",
};

test("registers only metadata for a local GGUF file and persists it", async () => {
  const result = await registerLocalModel(model);
  expect(result.ok).toBe(true);
  expect((await listRegisteredModels()).length).toBe(1);
});

test("rejects non-local and path traversal URIs, including encoded traversal", async () => {
  for (const fileUri of [
    "https://example.org/model.gguf",
    "file:///data/files/../model.gguf",
    "file:///data/files/%2e%2e/model.gguf",
    "file://remote-host/data/model.gguf",
    "file:///data/model.gguf?download=1",
    "file:///data/files/%00model.gguf",
    "file:///data/files/%2f..%2fmodel.gguf",
    "file:///data\\\\model.gguf",
    "file:///data/files/%ZZ.gguf",
  ]) {
    const result = await registerLocalModel({ ...model, fileUri });
    expect(result.ok).toBe(false);
  }
});

test("requires a non-empty identity and finite positive file size", async () => {
  expect((await registerLocalModel({ ...model, id: " " })).ok).toBe(false);
  expect((await registerLocalModel({ ...model, displayName: " " })).ok).toBe(false);
  expect((await registerLocalModel({ ...model, fileSizeMb: Number.POSITIVE_INFINITY })).ok).toBe(false);
});

test("requires license and source metadata", async () => {
  const result = await registerLocalModel({ ...model, licenseUrl: "http://example.org/license" });
  expect(result.ok).toBe(false);
});

test("forgets only the selected model metadata", async () => {
  await registerLocalModel(model);
  const remaining = await forgetRegisteredModel("qwen-test");
  expect(remaining).toHaveLength(0);
});

test("does not mark a model loadable when no model record exists", async () => {
  const result = await assessRegisteredModel("missing", {
    platform: "android", androidApi: 34, abi: "arm64-v8a",
    totalMemoryMb: 6144, availableMemoryMb: 3072, freeStorageMb: 4096,
  });
  expect(result.hardwareEligible).toBe(false);
});
