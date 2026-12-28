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

test("rejects non-local and path traversal URIs", async () => {
  const remote = await registerLocalModel({ ...model, fileUri: "https://example.org/model.gguf" });
  expect(remote.ok).toBe(false);
  const traversal = await registerLocalModel({ ...model, fileUri: "file:///data/files/../model.gguf" });
  expect(traversal.ok).toBe(false);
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
