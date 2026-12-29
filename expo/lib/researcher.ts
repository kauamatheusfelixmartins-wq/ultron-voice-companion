export type ResearchSource = { title: string; url: string; excerpt: string; provider: "Wikipedia" | "OpenAlex"; year?: number };
export type ResearchResult = { query: string; sources: ResearchSource[]; warnings: string[] };
type Fetcher = typeof fetch;

function cleanSnippet(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}

async function getJson(url: string, fetcher: Fetcher): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetcher(url, { method: "GET", headers: { accept: "application/json" }, signal: controller.signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return await response.json();
  } finally { clearTimeout(timeout); }
}

async function searchWikipedia(query: string, fetcher: Fetcher): Promise<ResearchSource[]> {
  const params = new URLSearchParams({ action: "query", list: "search", srsearch: query, srlimit: "4", format: "json", origin: "*", utf8: "1" });
  const payload = await getJson("https://pt.wikipedia.org/w/api.php?" + params.toString(), fetcher);
  if (!payload || typeof payload !== "object" || !("query" in payload) || !payload.query || typeof payload.query !== "object" || !("search" in payload.query) || !Array.isArray(payload.query.search)) throw new Error("Resposta inválida da Wikipedia.");
  return payload.query.search.slice(0, 4).flatMap((item: unknown) => {
    if (!item || typeof item !== "object" || !("title" in item) || typeof item.title !== "string") return [];
    const title = item.title;
    const page = "https://pt.wikipedia.org/wiki/" + encodeURIComponent(title.replace(/ /g, "_"));
    const excerpt = "snippet" in item && typeof item.snippet === "string" ? cleanSnippet(item.snippet) : "Artigo da Wikipédia em português.";
    return [{ title, url: page, excerpt, provider: "Wikipedia" as const }];
  });
}

async function searchOpenAlex(query: string, fetcher: Fetcher): Promise<ResearchSource[]> {
  const params = new URLSearchParams({ search: query, per_page: "4", select: "title,publication_year,doi,primary_location" });
  const payload = await getJson("https://api.openalex.org/works?" + params.toString(), fetcher);
  if (!payload || typeof payload !== "object" || !("results" in payload) || !Array.isArray(payload.results)) throw new Error("Resposta inválida do OpenAlex.");
  return payload.results.slice(0, 4).flatMap((item: unknown) => {
    if (!item || typeof item !== "object" || !("title" in item) || typeof item.title !== "string" || !item.title.trim()) return [];
    const location = "primary_location" in item && item.primary_location && typeof item.primary_location === "object" && "landing_page_url" in item.primary_location && typeof item.primary_location.landing_page_url === "string" ? item.primary_location.landing_page_url : "";
    const doi = "doi" in item && typeof item.doi === "string" ? item.doi : "";
    const url = location || (doi ? (doi.startsWith("http") ? doi : "https://doi.org/" + doi.replace(/^https?:\/\/doi.org\//, "")) : "https://openalex.org/");
    const year = "publication_year" in item && typeof item.publication_year === "number" ? item.publication_year : undefined;
    return [{ title: item.title, url, excerpt: "Publicação acadêmica indexada no OpenAlex." + (year ? " Ano: " + year + "." : ""), provider: "OpenAlex" as const, ...(year ? { year } : {}) }];
  });
}

/** Free, keyless discovery across Portuguese Wikipedia and the OpenAlex scholarly catalog. */
export async function researchWeb(query: string, fetcher: Fetcher = fetch): Promise<ResearchResult> {
  const normalized = query.trim().replace(/\s+/g, " ");
  if (normalized.length < 3) throw new Error("Digite um assunto com pelo menos 3 caracteres para pesquisar.");
  if (normalized.length > 240) throw new Error("A pesquisa deve ter no máximo 240 caracteres.");
  const settled = await Promise.allSettled([searchWikipedia(normalized, fetcher), searchOpenAlex(normalized, fetcher)]);
  const sources: ResearchSource[] = [];
  const warnings: string[] = [];
  if (settled[0].status === "fulfilled") sources.push(...settled[0].value);
  else warnings.push("Wikipedia indisponível nesta consulta.");
  if (settled[1].status === "fulfilled") sources.push(...settled[1].value);
  else warnings.push("Catálogo acadêmico OpenAlex indisponível nesta consulta.");
  const unique = sources.filter((source, index, all) => all.findIndex((other) => other.url === source.url) === index).slice(0, 6);
  if (!unique.length) throw new Error("Não consegui acessar as fontes gratuitas agora. Verifique a internet e tente novamente.");
  return { query: normalized, sources: unique, warnings };
}

export function formatResearchResult(result: ResearchResult): string {
  const lines = result.sources.map((source, index) => {
    const year = source.year ? " (" + source.year + ")" : "";
    return (index + 1) + ". " + source.title + year + " — " + source.excerpt + "\nFonte: " + source.provider + " — " + source.url;
  });
  const warning = result.warnings.length ? "\n\nAviso: " + result.warnings.join(" ") : "";
  return "Encontrei " + result.sources.length + " fontes para “" + result.query + "”:\n\n" + lines.join("\n\n") + warning + "\n\nEstas são referências para consulta; confira o conteúdo original antes de tomar decisões importantes.";
}
