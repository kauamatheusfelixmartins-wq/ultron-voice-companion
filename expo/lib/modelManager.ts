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
  state: "pending-verification";
};

export type ModelManagerResult =
  | { ok: true; models: LocalModelRecord[] }
  | { ok: false; reason: string; models: LocalModelRecord[] };

function isSafeLocalFileUri(uri: string): boolean {
  if (!uri.startsWith("file:///") || uri.includes("\\") || /[?#\u0000-\u001f\u007f]/.test(uri)) return false;
  try {
    const decodedPath = decodeURIComponent(uri.slice("file://".length));
    return decodedPath.startsWith("/")
      && !decodedPath.includes("\\")
      && !/[\u0000-\u001f\u007f]/.test(decodedPath)
      && !decodedPath.split("/").some((segment) => segment === "." || segment === "..");
  } catch {
    return false;
  }
}

function isValidRecord(value: unknown): value is LocalModelRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<LocalModelRecord>;
  return typeof record.id === "string" && record.id.trim().length > 0
    && typeof record.candidateId === "string"
    && typeof record.displayName === "string" && record.displayName.trim().length > 0
    && typeof record.fileUri === "string" && isSafeLocalFileUri(record.fileUri)
    && typeof record.fileSizeMb === "number" && Number.isFinite(record.fileSizeMb) && record.fileSizeMb > 0
    && record.format === "GGUF"
    && typeof record.licenseName === "string" && record.licenseName.trim().length > 0
    && typeof record.licenseUrl === "string" && record.licenseUrl.startsWith("https://")
    && typeof record.sourceUrl === "string" && record.sourceUrl.startsWith("https://")
    && typeof record.registeredAt === "number" && Number.isFinite(record.registeredAt)
    && record.state === "pending-verification";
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
 * Records a staged local model as pending verification. This function does not
 * verify bytes, calculate SHA-256, activate, load, or execute model weights.
 * Pending records must never be treated as inference-ready.
 */
export async function registerLocalModel(input: Omit<LocalModelRecord, "registeredAt" | "state">): Promise<ModelManagerResult> {
  const current = await listRegisteredModels();
  const candidate = MODEL_CANDIDATES.find((item) => item.id === input.candidateId);
  if (!candidate) return { ok: false, reason: "Modelo fora do catálogo aprovado.", models: current };
  if (!input.id.trim() || !input.displayName.trim()) return { ok: false, reason: "Identificador e nome do modelo são obrigatórios.", models: current };
  if (!isSafeLocalFileUri(input.fileUri)) return { ok: false, reason: "O arquivo precisa estar em um caminho file:// local válido e sem segmentos de travessia.", models: current };
  if (!Number.isFinite(input.fileSizeMb) || input.fileSizeMb <= 0) return { ok: false, reason: "Tamanho do arquivo inválido.", models: current };
  if (input.format !== candidate.format) return { ok: false, reason: "Formato do arquivo incompatível com o candidato.", models: current };
  if (!input.licenseName.trim() || !input.licenseUrl.startsWith("https://") || !input.sourceUrl.startsWith("https://")) {
    return { ok: false, reason: "Informe licença e origem HTTPS verificáveis antes de registrar o modelo.", models: current };
  }
  const record: LocalModelRecord = { ...input, registeredAt: Date.now(), state: "pending-verification" };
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
  if (record.state !== "pending-verification") reasons.push("Estado do modelo não reconhecido.");
  reasons.push("Modelo registrado apenas como pendente: SHA-256 e integridade do arquivo ainda não foram verificados. Inferência bloqueada.");
  if (assessment.eligibleToAttempt) reasons.push("Hardware atende à triagem inicial; isso não libera o carregamento do arquivo.");
  return { record, hardwareEligible: assessment.eligibleToAttempt && Boolean(candidate), reasons };
}
