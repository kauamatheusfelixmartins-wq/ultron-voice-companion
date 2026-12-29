import { Dimensions, Platform, PixelRatio } from "react-native";

export type DeviceProfile = {
  name: string;
  platform: string;
  osVersion: string;
  androidApi: number | null;
  formFactor: "tablet" | "phone" | "computer" | "unknown";
  screen: string;
  recommendation: string;
  recommendedWorkloads: string[];
  strongerOption: string;
  strongerWarning: string;
  detected: string[];
  unknown: string[];
};

type NativeDeviceConstants = {
  Model?: string;
  Brand?: string;
  Manufacturer?: string;
  Release?: string;
};

export function getDeviceProfile(): DeviceProfile {
  const { width, height } = Dimensions.get("screen");
  const shortestSide = Math.min(width, height);
  const formFactor = shortestSide >= 600
    ? "tablet"
    : Platform.OS === "web" ? "computer" : Platform.OS === "android" || Platform.OS === "ios" ? "phone" : "unknown";
  const constants = (Platform.constants ?? {}) as unknown as NativeDeviceConstants;
  const model = [constants.Brand, constants.Manufacturer, constants.Model].filter(Boolean).join(" ").trim();
  const osVersion = String(Platform.Version ?? constants.Release ?? "desconhecida");
  const androidApi = Platform.OS === "android" && typeof Platform.Version === "number"
    ? Platform.Version
    : Platform.OS === "android" ? Number.parseInt(osVersion, 10) || null : null;
  const screen = `${Math.round(width)} × ${Math.round(height)} dp · escala ${PixelRatio.get()}×`;

  let recommendation = "Perfil básico e seguro";
  let recommendedWorkloads = [
    "Assistente central e agentes de comandos",
    "Voz, notas, tarefas e lembretes",
    "Clima e pesquisa quando houver internet",
  ];
  let strongerOption = "Modelo de IA local pequeno e quantizado";
  let strongerWarning = "Não recomendado ainda: memória RAM, processador e espaço livre não foram medidos. Não baixe modelos antes de confirmar esses requisitos.";

  if (Platform.OS === "android" && androidApi !== null && androidApi <= 27) {
    recommendation = "Básico — recomendado para este Android antigo";
    recommendedWorkloads = [
      "Interface, voz do sistema e comandos locais",
      "Agentes leves: notas, tarefas e configurações",
      "Clima e pesquisa pela internet",
    ];
    strongerOption = "IA generativa local ou vários modelos simultâneos";
    strongerWarning = "Não recomendado: Android antigo e memória/CPU/GPU desconhecidas. Prefira agentes leves; modelos locais podem travar ou nem instalar.";
  } else if (Platform.OS === "android" && androidApi !== null && androidApi >= 30) {
    recommendation = "Intermediário — recomendado para recursos e agentes leves";
    recommendedWorkloads = [
      "Tudo do perfil básico",
      "Vários agentes leves coordenados",
      "Preparado para avaliar um modelo local pequeno, após medir RAM e armazenamento",
    ];
    strongerWarning = "Não recomendado sem confirmar pelo menos 6 GB de RAM disponível para o aparelho, armazenamento livre e suporte nativo. A versão do Android sozinha não garante desempenho.";
  } else if (Platform.OS === "ios") {
    recommendation = "Perfil iOS — recursos leves recomendados";
    recommendedWorkloads = [
      "Assistente central e agentes de ferramentas",
      "Voz, notas, tarefas e recursos online",
      "Modelo local somente após validar compatibilidade nativa",
    ];
    strongerWarning = "Não recomendado sem medir memória, armazenamento e compatibilidade do runtime local.";
  } else if (Platform.OS === "web") {
    recommendation = "Perfil navegador — recomendado para interface e agentes online";
    recommendedWorkloads = [
      "Interface adaptável para computador ou tablet",
      "Agentes de tarefas e pesquisa online",
      "Não presume acesso a hardware ou inferência local",
    ];
    strongerOption = "Executar modelos locais diretamente no navegador";
    strongerWarning = "Não recomendado automaticamente: o navegador não informa de forma confiável RAM disponível, GPU ou limites do dispositivo.";
  }

  return {
    name: model || (Platform.OS === "web" ? "Navegador" : "Dispositivo sem identificação"),
    platform: Platform.OS,
    osVersion,
    androidApi,
    formFactor,
    screen,
    recommendation,
    recommendedWorkloads,
    strongerOption,
    strongerWarning,
    detected: [
      `Plataforma: ${Platform.OS}`,
      `Sistema: ${osVersion}`,
      `Formato: ${formFactor === "tablet" ? "tablet" : formFactor === "phone" ? "celular" : formFactor === "computer" ? "computador/navegador" : "não identificado"}`,
      `Tela: ${screen}`,
      ...(model ? [`Modelo informado pelo sistema: ${model}`] : []),
      ...(androidApi !== null ? [`Android API: ${androidApi}`] : []),
    ],
    unknown: ["RAM disponível", "Processador e núcleos", "GPU e aceleração de IA", "Armazenamento livre", "Temperatura e desempenho sustentado"],
  };
}
