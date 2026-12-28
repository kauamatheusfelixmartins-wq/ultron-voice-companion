import { expect, test } from "bun:test";
import { getCurrentWeather } from "./weather";

test("resolves a city and returns current weather", async () => {
  const urls: string[] = [];
  const fetcher = async (input: RequestInfo | URL) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("geocoding-api")) {
      return new Response(JSON.stringify({ results: [{ name: "Deodápolis", admin1: "Mato Grosso do Sul", latitude: -22.27, longitude: -54.17 }] }));
    }
    return new Response(JSON.stringify({ current: { temperature_2m: 29, relative_humidity_2m: 55, apparent_temperature: 31, weather_code: 2, wind_speed_10m: 12 } }));
  };
  const result = await getCurrentWeather("Deodápolis, MS", fetcher);
  expect(urls).toHaveLength(2);
  expect(result.city).toContain("Deodápolis");
  expect(result.temperature).toBe(29);
  expect(result.description).toBe("Poucas nuvens");
});

test("rejects unknown cities", async () => {
  await expect(getCurrentWeather("Cidade inexistente", async () =>
    new Response(JSON.stringify({ results: [] }))
  )).rejects.toThrow("Cidade não encontrada");
});
