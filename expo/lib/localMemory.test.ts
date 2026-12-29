import { expect, test } from "bun:test";
import { formatLocalMemory, normalizeMemoryText, parseLocalMemoryCommand, type LocalMemoryEntry } from "./localMemory";

test("parses explicit memory save requests without saving ordinary conversation", () => {
  expect(parseLocalMemoryCommand("ULTRON, lembre que gosto de café")).toEqual({ type: "save", text: "gosto de café" });
  expect(parseLocalMemoryCommand("guarde que prefiro respostas curtas")).toEqual({ type: "save", text: "prefiro respostas curtas" });
  expect(parseLocalMemoryCommand("hoje eu tomei café")).toEqual({ type: "help" });
});

test("lists and clears memory requests in Portuguese with or without accents", () => {
  expect(parseLocalMemoryCommand("mostre minha memória")).toEqual({ type: "list" });
  expect(parseLocalMemoryCommand("o que voce lembra?")).toEqual({ type: "list" });
  expect(parseLocalMemoryCommand("apague toda a memória")).toEqual({ type: "clear" });
});

test("parses requests to forget a specific item", () => {
  expect(parseLocalMemoryCommand("esqueça café")).toEqual({ type: "forget", text: "cafe" });
  expect(parseLocalMemoryCommand("remova da memoria bicicleta")).toEqual({ type: "forget", text: "bicicleta" });
});

test("normalizes accents and case for duplicate detection and deletion", () => {
  expect(normalizeMemoryText("Café com AÇÚCAR")).toBe("cafe com acucar");
  const entries: LocalMemoryEntry[] = [
    { id: "1", text: "Gosto de café sem açúcar", createdAt: 1 },
    { id: "2", text: "Prefiro chá", createdAt: 2 },
  ];
  const needle = normalizeMemoryText("CAFE");
  expect(entries.filter((entry) => normalizeMemoryText(entry.text).includes(needle))).toHaveLength(1);
  expect(normalizeMemoryText(entries[0]!.text)).toBe(normalizeMemoryText("Gosto de cafe sem acucar"));
});

test("formats an empty and populated memory list", () => {
  expect(formatLocalMemory([])).toContain("Ainda não guardei");
  expect(formatLocalMemory([{ id: "1", text: "gosto de café", createdAt: 1 }])).toContain("Tenho 1 informação guardada");
});
