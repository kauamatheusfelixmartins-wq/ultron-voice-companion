export type LocalRuntimePlatform = "android" | "ios" | "windows" | "macos" | "linux" | "web" | "unknown";

export type LocalRuntimeStatus = {
  available: boolean;
  platform: LocalRuntimePlatform;
  engine: string | null;
  reason: string;
};

export type DeviceHardwareFacts = {
  platform: LocalRuntimePlatform;
  androidApi: number | null;
  abi: string | null;
  totalMemoryMb: number | null;
  availableMemoryMb: number | null;
  freeStorageMb: number | null;
};

export type ModelCandidate = {
  id: string;
  label: string;
  format: "GGUF";
  minimumAndroidApi: number;
  requiredAbi: "arm64-v8a";
  minimumTotalMemoryMb: number;
  minimumAvailableMemoryMb: number;
  minimumFreeStorageMb: number;
  note: string;
};

export type ModelAssessment = {
  candidate: ModelCandidate | null;
  eligibleToAttempt: boolean;
  missingFacts: string[];
  reasons: string[];
};

export const MODEL_CANDIDATES: readonly ModelCandidate[] = [
  {
    id: "qwen3-0.6b-instruct-q4",
    label: "Qwen3 0.6B Instruct · quantização Q4 (candidato)",
    format: "GGUF",
    minimumAndroidApi: 28,
    requiredAbi: "arm64-v8a",
    minimumTotalMemoryMb: 4096,
    minimumAvailableMemoryMb: 2048,
    minimumFreeStorageMb: 2048,
    note: "Limites iniciais conservadores para triagem, não garantia de desempenho ou compatibilidade.",
  },
];

export function assessLocalModel(hardware: DeviceHardwareFacts): ModelAssessment {
  const missingFacts: string[] = [];
  const reasons: string[] = [];
  if (hardware.platform !== "android") {
    reasons.push("O primeiro protótipo nativo planejado é Android; esta plataforma ainda não tem runtime validado.");
    return { candidate: null, eligibleToAttempt: false, missingFacts, reasons };
  }
  if (hardware.androidApi === null) missingFacts.push("versão/API Android");
  if (!hardware.abi) missingFacts.push("arquitetura/ABI do processador");
  if (hardware.totalMemoryMb === null) missingFacts.push("RAM total");
  if (hardware.availableMemoryMb === null) missingFacts.push("RAM disponível no momento");
  if (hardware.freeStorageMb === null) missingFacts.push("armazenamento livre");
  if (missingFacts.length) {
    reasons.push("Não recomendar nem baixar modelo enquanto os requisitos do aparelho forem desconhecidos.");
    return { candidate: MODEL_CANDIDATES[0] ?? null, eligibleToAttempt: false, missingFacts, reasons };
  }

  const candidate = MODEL_CANDIDATES[0] ?? null;
  if (!candidate) return { candidate: null, eligibleToAttempt: false, missingFacts, reasons: ["Nenhum modelo catalogado."] };
  if (hardware.androidApi! < candidate.minimumAndroidApi) reasons.push(`Android API ${candidate.minimumAndroidApi} ou superior é necessário para o protótipo nativo planejado.`);
  if (hardware.abi !== candidate.requiredAbi) reasons.push(`Arquitetura ${candidate.requiredAbi} necessária para este primeiro candidato.`);
  if (hardware.totalMemoryMb! < candidate.minimumTotalMemoryMb) reasons.push(`RAM total abaixo do limite inicial de ${candidate.minimumTotalMemoryMb / 1024} GB.`);
  if (hardware.availableMemoryMb! < candidate.minimumAvailableMemoryMb) reasons.push(`RAM disponível abaixo do limite inicial de ${candidate.minimumAvailableMemoryMb / 1024} GB neste momento.`);
  if (hardware.freeStorageMb! < candidate.minimumFreeStorageMb) reasons.push(`Armazenamento livre abaixo de ${candidate.minimumFreeStorageMb / 1024} GB.`);
  if (reasons.length === 0) reasons.push("Requisitos preliminares atendidos. Ainda é obrigatório validar runtime, temperatura, velocidade e estabilidade no aparelho.");
  const eligibleToAttempt = reasons.length === 0;
  if (eligibleToAttempt) reasons.push("Requisitos preliminares atendidos. Ainda é obrigatório validar runtime, temperatura, velocidade e estabilidade no aparelho.");
  return { candidate, eligibleToAttempt, missingFacts, reasons };
}

export interface LocalInferenceRuntime {
  getStatus(): Promise<LocalRuntimeStatus>;
  loadModel(modelPath: string): Promise<void>;
  generate(prompt: string, signal?: AbortSignal): Promise<string>;
  unloadModel(): Promise<void>;
}

const unavailableStatus: LocalRuntimeStatus = {
  available: false,
  platform: "unknown",
  engine: null,
  reason: "Runtime nativo ainda não integrado. O ULTRON mantém os recursos locais leves.",
};

export const localInferenceRuntime: LocalInferenceRuntime = {
  async getStatus() {
    return unavailableStatus;
  },
  async loadModel() {
    throw new Error(unavailableStatus.reason);
  },
  async generate() {
    throw new Error(unavailableStatus.reason);
  },
  async unloadModel() {
    return;
  },
};
