// Official Qwen model card, pinned to an immutable revision.
// Metadata only: downloading and verification must be implemented before use.
export const QWEN_LOCAL_MODEL = {
  id: "qwen3-0.6b-instruct-q4",
  name: "Qwen3 0.6B Q4_K_M",
  filename: "Qwen3-0.6B-Q4_K_M.gguf",
  revision: "8e42d41f70cb6c571f58c3f31bd9287b372d97cc",
  sourceUrl: "https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/resolve/8e42d41f70cb6c571f58c3f31bd9287b372d97cc/Qwen3-0.6B-Q4_K_M.gguf",
  sha256: "b0638f08417a2d3c8652760462eb5407c6e30173cf9608ad0820757a281eea0e",
  license: "Apache-2.0",
  licenseUrl: "https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/blob/8e42d41f70cb6c571f58c3f31bd9287b372d97cc/LICENSE",
  displaySize: "397 MB",
} as const;
/**
 * NVIDIA Nemotron 3 Ultra is a frontier 550B MoE model.
 * It is catalogued for an optional desktop/server reasoning provider;
 * it is not downloaded to Android because that size is not practical on a phone.
 */
export const NEMOTRON_3_ULTRA = {
  id: "nemotron-3-ultra",
  name: "NVIDIA Nemotron 3 Ultra",
  parameters: "550B total / 55B active",
  context: "1M tokens",
  status: "optional-provider",
  sourceUrl: "https://developer.nvidia.com/blog/nvidia-nemotron-3-ultra-powers-faster-more-efficient-reasoning-for-long-running-agents/",
  license: "NVIDIA open model terms",
} as const;

