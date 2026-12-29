import { Platform } from "react-native";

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
    label: "Qwen3 0.6B · GGUF Q4 (modelo leve para aparelhos com pouca RAM)",
    format: "GGUF",
    minimumAndroidApi: 28,
    requiredAbi: "arm64-v8a",
    minimumTotalMemoryMb: 4096,
    minimumAvailableMemoryMb: 2048,
    minimumFreeStorageMb: 1200,
    note: "Requisitos mínimos de triagem, não garantia de compatibilidade ou velocidade. O desempenho depende do processador, RAM livre e variante GGUF.",
  },
];

export function assessLocalModel(hardware: DeviceHardwareFacts): ModelAssessment {
  const missingFacts: string[] = [];
  const reasons: string[] = [];
  if (hardware.platform !== "android") {
    reasons.push("O runtime nativo llama.cpp está habilitado somente no Android nesta versão.");
    return { candidate: null, eligibleToAttempt: false, missingFacts, reasons };
  }
  if (hardware.androidApi === null) missingFacts.push("versão/API Android");
  if (!hardware.abi) missingFacts.push("arquitetura/ABI do processador");
  if (hardware.totalMemoryMb === null) missingFacts.push("RAM total");
  if (hardware.availableMemoryMb === null) missingFacts.push("RAM disponível no momento");
  if (hardware.freeStorageMb === null) missingFacts.push("armazenamento livre");
  if (missingFacts.length) {
    reasons.push("Não iniciar o modelo sem conhecer os requisitos do aparelho.");
    return { candidate: MODEL_CANDIDATES[0] ?? null, eligibleToAttempt: false, missingFacts, reasons };
  }

  const candidate = MODEL_CANDIDATES[0] ?? null;
  if (!candidate) return { candidate: null, eligibleToAttempt: false, missingFacts, reasons: ["Nenhum modelo catalogado."] };
  if (hardware.androidApi! < candidate.minimumAndroidApi) reasons.push(`Android API ${candidate.minimumAndroidApi} ou superior é necessário.`);
  if (hardware.abi !== candidate.requiredAbi) reasons.push(`Arquitetura ${candidate.requiredAbi} necessária para este candidato.`);
  if (hardware.totalMemoryMb! < candidate.minimumTotalMemoryMb) reasons.push(`RAM total abaixo de ${candidate.minimumTotalMemoryMb / 1024} GB.`);
  if (hardware.availableMemoryMb! < candidate.minimumAvailableMemoryMb) reasons.push(`RAM disponível abaixo de ${candidate.minimumAvailableMemoryMb / 1024} GB.`);
  if (hardware.freeStorageMb! < candidate.minimumFreeStorageMb) reasons.push(`Armazenamento livre abaixo de ${candidate.minimumFreeStorageMb} MB.`);
  const eligibleToAttempt = reasons.length === 0;
  if (eligibleToAttempt) reasons.push("Triagem preliminar aprovada. Ainda é necessário testar carregamento, temperatura, velocidade e estabilidade no aparelho.");
  return { candidate, eligibleToAttempt, missingFacts, reasons };
}

export interface LocalInferenceRuntime {
  getStatus(): Promise<LocalRuntimeStatus>;
  loadModel(modelPath: string): Promise<void>;
  generate(prompt: string, signal?: AbortSignal): Promise<string>;
  unloadModel(): Promise<void>;
}

type LlamaContext = Awaited<ReturnType<typeof import("llama.rn").initLlama>>;
let llamaContext: LlamaContext | null = null;
let loadedModelPath: string | null = null;
let loadingPromise: Promise<void> | null = null;

function currentPlatform(): LocalRuntimePlatform {
  if (Platform.OS === "android" || Platform.OS === "ios" || Platform.OS === "web") return Platform.OS;
  return "unknown";
}

export const localInferenceRuntime: LocalInferenceRuntime = {
  async getStatus() {
    const platform = currentPlatform();
    if (platform !== "android") {
      return { available: false, platform, engine: null, reason: "O motor llama.cpp requer Android nativo nesta versão." };
    }
    return {
      available: Boolean(llamaContext),
      platform,
      engine: "llama.cpp via llama.rn",
      reason: llamaContext ? "Modelo local carregado e pronto." : "Motor nativo integrado. Selecione um arquivo GGUF local para carregar.",
    };
  },

  async loadModel(modelPath: string) {
    if (currentPlatform() !== "android") throw new Error("A inferência local está disponível somente no Android nativo.");
    if (!modelPath.startsWith("file://")) throw new Error("O modelo precisa estar salvo no armazenamento local do aparelho.");
    if (llamaContext && loadedModelPath === modelPath) return;
    if (loadingPromise) await loadingPromise;
    if (llamaContext && loadedModelPath === modelPath) return;
    loadingPromise = (async () => {
      if (llamaContext) {
        await llamaContext.release();
        llamaContext = null;
        loadedModelPath = null;
      }
      const { initLlama } = await import("llama.rn");
      const context = await initLlama({
        model: modelPath,
        n_ctx: 1024,
        n_batch: 128,
        n_threads: 4,
        n_gpu_layers: 0,
        use_mlock: false,
      });
      llamaContext = context;
      loadedModelPath = modelPath;
    })();
    try {
      await loadingPromise;
    } finally {
      loadingPromise = null;
    }
  },

  async generate(prompt: string, signal?: AbortSignal) {
    if (signal?.aborted) throw new Error("Geração cancelada.");
    if (!llamaContext) throw new Error("Nenhum modelo local carregado. Carregue um arquivo GGUF primeiro.");
    const result = await llamaContext.completion({
      messages: [
        {
          role: "system",
          content: "Você é ULTRON, um assistente pessoal útil, cuidadoso e direto. Responda sempre em português brasileiro, explique quando não souber e nunca invente ações realizadas.",
        },
        { role: "user", content: prompt },
      ],
      n_predict: 256,
      temperature: 0.7,
      top_p: 0.9,
    });
    if (signal?.aborted) throw new Error("Geração cancelada após a conclusão do processamento.");
    const answer = result.text.trim();
    if (!answer) throw new Error("O modelo local não retornou uma resposta.");
    return answer;
  },

  async unloadModel() {
    if (loadingPromise) await loadingPromise;
    if (llamaContext) await llamaContext.release();
    llamaContext = null;
    loadedModelPath = null;
  },
};
