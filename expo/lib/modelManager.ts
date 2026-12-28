import AsyncStorage from "@react-native-async-storage/async-storage";
import { MODEL_CANDIDATES, type DeviceHardwareFacts, assessLocalModel } from "./localInference";

const STORAGE_KEY = "ultron.local-models.v1";

export type LocalModelRecord = {
  id: string;
  candidateId: string;
  displayName: string;
  fileUri: string;
  fileSizeMb: number;
  format: "GGUF";
  licenseName: string;
  licenseUrl: string;
  sourceUrl: string;
  registeredAt: number;
  state: "registered";
};

export type ModelManagerResult =
  | { ok: true; models: LocalModelRecord[] }
  | { ok: false; reason: string; models: LocalModelRecord[] };

function isSafeLocalFileUri(uri: string): boolean {
  return uri.startsWith("file://") && !uri.includes("\\") && !uri.split("/").includes("..");
}

function isValidRecord(value: unknown): value is LocalModelRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<LocalModelRecord>;
  return typeof record.id === "string"
    && typeof record.candidateId === "string"
    && typeof record.displayName === "string"
    && typeof record.fileUri === "string"
    && isSafeLocalFileUri(record.fileUri)
    && typeof record.fileSizeMb === "number"
    && record.fileSizeMb > 0
    && record.format === "GGUF"
    && typeof record.licenseName === "string"
    && typeof record.licenseUrl === "string"
    && typeof record.sourceUrl === "string"
    && typeof record.registeredAt === "number"
    && record.state === "registered";
}

export async function listRegisteredModels(): Promise<LocalModelRecord[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidRecord);
  } catch {
    return [];
  }
}

/**
 * Registers metadata for a local model file. The caller must place it in
 * app-private storage before registration. This function does not verify that.
 * It does not copy, download, inspect, load, or execute model weights.
 */
export async function registerLocalModel(input: Omit<LocalModelRecord, "registeredAt" | "state">): Promise<ModelManagerResult> {
  const current = await listRegisteredModels();
  const candidate = MODEL_CANDIDATES.find((item) => item.id === input.candidateId);
  if (!candidate) return { ok: false, reason: "Modelo fora do catálogo aprovado.", models: current };
  if (!isSafeLocalFileUri(input.fileUri)) return { ok: false, reason: "O arquivo precisa estar em um caminho file:// local e sem segmentos de travessia.", models: current };
  if (!Number.isFinite(input.fileSizeMb) || input.fileSizeMb <= 0) return { ok: false, reason: "Tamanho do arquivo inválido.", models: current };
  if (input.format !== candidate.format) return { ok: false, reason: "Formato do arquivo incompatível com o candidato.", models: current };
  if (!input.licenseName.trim() || !input.licenseUrl.startsWith("https://") || !input.sourceUrl.startsWith("https://")) {
    return { ok: false, reason: "Informe licença e origem HTTPS verificáveis antes de registrar o modelo.", models: current };
  }
  const record: LocalModelRecord = { ...input, registeredAt: Date.now(), state: "registered" };
  const next = [...current.filter((item) => item.id !== record.id), record];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return { ok: true, models: next };
}

export async function forgetRegisteredModel(id: string): Promise<LocalModelRecord[]> {
  const next = (await listRegisteredModels()).filter((item) => item.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export async function assessRegisteredModel(
  modelId: string,
  hardware: DeviceHardwareFacts,
): Promise<{ record: LocalModelRecord | null; hardwareEligible: boolean; reasons: string[] }> {
  const record = (await listRegisteredModels()).find((item) => item.id === modelId) ?? null;
  if (!record) return { record: null, hardwareEligible: false, reasons: ["Modelo não está registrado neste aparelho."] };
  const assessment = assessLocalModel(hardware);
  const candidate = MODEL_CANDIDATES.find((item) => item.id === record.candidateId);
  const reasons = [...assessment.reasons];
  if (!candidate) reasons.push("Candidato não encontrado no catálogo.");
  if (assessment.eligibleToAttempt) reasons.push("Hardware atende à triagem inicial; arquivo e runtime ainda precisam de validação antes de carregar.");
  return { record, hardwareEligible: assessment.eligibleToAttempt && Boolean(candidate), reasons };
}
