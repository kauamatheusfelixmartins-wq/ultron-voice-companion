import { expect, test } from "bun:test";
import { formatResearchResult, researchWeb } from "./researcher";

test("searches Portuguese Wikipedia and OpenAlex and returns source links", async () => {
  const urls: string[] = [];
  const fetcher: typeof fetch = async (input) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("wikipedia.org")) return new Response(JSON.stringify({
      query: { search: [{ title: "Energia solar", snippet: "<b>Energia</b> renovável &amp; limpa" }] },
    }), { status: 200 });
    return new Response(JSON.stringify({
      results: [{ title: "Solar energy research", publication_year: 2024, doi: "https://doi.org/10.1234/example", primary_location: { landing_page_url: "https://example.org/paper" } }],
    }), { status: 200 });
  };
  const result = await researchWeb("energia solar", fetcher);
  expect(urls).toHaveLength(2);
  expect(result.sources).toHaveLength(2);
  expect(result.sources[0]?.excerpt).toBe("Energia renovável & limpa");
  expect(result.sources[1]?.year).toBe(2024);
  expect(formatResearchResult(result)).toContain("https://example.org/paper");
});

test("returns partial results when one research catalog is unavailable", async () => {
  const result = await researchWeb("história do Brasil", async (input) => {
    if (String(input).includes("wikipedia.org")) return new Response(JSON.stringify({ query: { search: [{ title: "Brasil" }] } }), { status: 200 });
    return new Response("unavailable", { status: 503 });
  });
  expect(result.sources).toHaveLength(1);
  expect(result.warnings).toHaveLength(1);
});

test("rejects empty and oversized research queries", async () => {
  await expect(researchWeb("  ")).rejects.toThrow("pelo menos 3");
  await expect(researchWeb("x".repeat(241))).rejects.toThrow("240 caracteres");
});

test("reports when no catalog can be reached", async () => {
  await expect(researchWeb("astronomia", async () => new Response("offline", { status: 503 }))).rejects.toThrow("fontes gratuitas");
});
