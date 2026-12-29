import { File, Paths } from "expo-file-system";
import { QWEN_LOCAL_MODEL } from "./modelCatalog";

// Staging only: a downloaded file is NOT verified or eligible for inference.
// Call only after the user explicitly requests the download.
export async function downloadModelToStaging(
  onProgress: (fraction: number | null) => void,
  signal?: AbortSignal,
): Promise<{ uri: string; bytes: number }> {
  const destination = new File(Paths.document, QWEN_LOCAL_MODEL.filename + ".pending");
  if (destination.exists) {
    throw new Error("Já existe um arquivo pendente. Verifique-o antes de baixar novamente.");
  }
  const task = File.createDownloadTask(QWEN_LOCAL_MODEL.sourceUrl, destination, {
    signal,
    onProgress: ({ bytesWritten, totalBytes }) => {
      onProgress(totalBytes > 0 ? Math.min(1, bytesWritten / totalBytes) : null);
    },
  });
  try {
    const file = await task.downloadAsync();
    if (!file || !file.exists || file.size <= 0) throw new Error("Download não concluído.");
    // Qwen file is expected to be approximately 397 MB; this is only a size sanity check.
    if (file.size < 350 * 1024 * 1024 || file.size > 450 * 1024 * 1024) {
      throw new Error("O tamanho recebido não corresponde ao modelo esperado.");
    }
    // SHA-256 verification is still required before registration or inference.
    return { uri: file.uri, bytes: file.size };
  } catch (error) {
    if (destination.exists) destination.delete();
    throw error;
  }
}
