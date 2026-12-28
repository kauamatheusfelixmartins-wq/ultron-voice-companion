export type WeatherSnapshot = {
  city: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  description: string;
};

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

function describeWeather(code: number): string {
  if (code === 0) return "Céu limpo";
  if ([1, 2].includes(code)) return "Poucas nuvens";
  if (code === 3) return "Nublado";
  if ([45, 48].includes(code)) return "Neblina";
  if ([51, 53, 55, 56, 57].includes(code)) return "Garoa";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Chuva";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Neve";
  if ([95, 96, 99].includes(code)) return "Tempestade";
  return "Condição variável";
}

export async function getCurrentWeather(city: string, fetcher: FetchLike = fetch): Promise<WeatherSnapshot> {
  const query = city.trim();
  if (query.length < 2) throw new Error("Informe uma cidade para consultar o clima.");
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=pt&format=json`;
  const geoResponse = await fetcher(geoUrl);
  if (!geoResponse.ok) throw new Error("Não consegui localizar essa cidade.");
  const geo = await geoResponse.json() as { results?: Array<{ name?: string; admin1?: string; latitude: number; longitude: number }> };
  const place = geo.results?.[0];
  if (!place || !Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) {
    throw new Error("Cidade não encontrada. Confira o nome e tente novamente.");
  }
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    timezone: "auto",
  });
  const weatherResponse = await fetcher(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  if (!weatherResponse.ok) throw new Error("O serviço de previsão do tempo está indisponível.");
  const data = await weatherResponse.json() as {
    current?: { temperature_2m?: number; relative_humidity_2m?: number; apparent_temperature?: number; weather_code?: number; wind_speed_10m?: number };
  };
  const current = data.current;
  if (!current || ![current.temperature_2m, current.relative_humidity_2m, current.apparent_temperature, current.weather_code, current.wind_speed_10m].every(Number.isFinite)) {
    throw new Error("A previsão retornou dados incompletos.");
  }
  return {
    city: [place.name, place.admin1].filter(Boolean).join(", "),
    temperature: current.temperature_2m as number,
    apparentTemperature: current.apparent_temperature as number,
    humidity: current.relative_humidity_2m as number,
    windSpeed: current.wind_speed_10m as number,
    description: describeWeather(current.weather_code as number),
  };
}
