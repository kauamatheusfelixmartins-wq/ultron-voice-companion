export type LocalMemoryEntry = {
  id: string;
  text: string;
  createdAt: number;
};

export type LocalMemoryCommand =
  | { type: "save"; text: string }
  | { type: "list" }
  | { type: "forget"; text: string }
  | { type: "clear" }
  | { type: "help" };

export function normalizeMemoryText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Parses explicit user requests only; ordinary conversation is never stored automatically. */
export function parseLocalMemoryCommand(input: string): LocalMemoryCommand {
  const text = input.trim();
  const folded = normalizeMemoryText(text);
  const clear = /^(?:apague|apaga|limpe|limpa|esqueca|esquece) (?:toda|todas|tudo da|toda a|todas as)? ?memoria(?: do ultron)?[.! ]*$/.test(folded);
  if (clear) return { type: "clear" };
  if (/^(?:o que voce lembra|o que voce sabe sobre mim|o que eu pedi para lembrar|minha memoria|mostre minha memoria|listar memoria|liste a memoria)[?!. ]*$/.test(folded)) return { type: "list" };
  const save = /^(?:ultron[, ]*)?(?:lembre-se que|lembre que|lembra que|guarde que|guarda que|salve na memoria que|anote que)\s+(.+?)[.! ]*$/.exec(text);
  if (save?.[1]) return { type: "save", text: save[1].trim() };
  const forget = /^(?:esqueca|esquece|apague|apaga|remova|remove) (?:da memoria )?(?:que )?(.+?)[.! ]*$/.exec(folded);
  if (forget?.[1] && !/^(?:minha memoria|a memoria|toda memoria)$/.test(normalizeMemoryText(forget[1]))) {
    return { type: "forget", text: forget[1].trim() };
  }
  return { type: "help" };
}

export function formatLocalMemory(entries: LocalMemoryEntry[]): string {
  if (!entries.length) return "Ainda não guardei nenhuma informação. Diga: “ULTRON, lembre que gosto de ...”.";
  return `Tenho ${entries.length} ${entries.length === 1 ? "informação guardada" : "informações guardadas"}: ${entries.map((entry, index) => `${index + 1}. ${entry.text}`).join("; ")}.`;
}
