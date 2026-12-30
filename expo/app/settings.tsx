import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, Share, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getDeviceProfile } from "@/lib/deviceProfile";
import { listSpecialistAgents } from "@/lib/agentRouter";
import { assessLocalModel, localInferenceRuntime } from "@/lib/localInference";
import { getDeviceHardwareFacts } from "@/lib/deviceHardware";
import { listRegisteredModels, type LocalModelRecord } from "@/lib/modelManager";
import { NEMOTRON_3_ULTRA, QWEN_LOCAL_MODEL } from "@/lib/modelCatalog";
import { downloadModelToStaging } from "@/lib/modelDownload";
import { createUnavailableSmartHomeAdapter, type SmartHomeProtocol } from "@/lib/smartHome";

type Preferences = { voice: boolean; haptics: boolean; keepAwake: boolean; wakeWord: boolean };
const KEY = "ultron.preferences.v1";
const VOICE_CATALOG_KEY = "ultron.voice-catalog.v1";
const DEFAULTS: Preferences = { voice: true, haptics: true, keepAwake: true, wakeWord: false };

function SettingRow({ title, detail, value, onChange, disabled = false }: { title: string; detail: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-4 border-b border-border py-4">
      <View className="flex-1">
        <Text className="text-[16px] font-semibold text-foreground">{title}</Text>
        <Text className="mt-1 text-[13px] leading-5 text-muted-foreground">{detail}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} disabled={disabled} />
    </View>
  );
}

function SystemRow({ title, detail, onPress }: { title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="flex-row items-center justify-between gap-3 border-b border-border py-4 active:opacity-60">
      <View className="flex-1">
        <Text className="text-[16px] font-semibold text-foreground">{title}</Text>
        <Text className="mt-1 text-[13px] leading-5 text-muted-foreground">{detail}</Text>
      </View>
      <Text className="text-[22px] text-primary">›</Text>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<Preferences>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const [weatherCity, setWeatherCity] = useState("Deodápolis, MS");
  const [transferText, setTransferText] = useState("");
  const [transferStatus, setTransferStatus] = useState("");
  const [voiceCatalog, setVoiceCatalog] = useState<string[]>([]);
  const [newVoiceName, setNewVoiceName] = useState("");
  const [voiceCatalogStatus, setVoiceCatalogStatus] = useState("");
  const [deviceProfile] = useState(() => getDeviceProfile());
  const [agents] = useState(() => listSpecialistAgents());
  const [runtimeStatus, setRuntimeStatus] = useState("Verificando runtime local…");
  const [hardwareStatus, setHardwareStatus] = useState("Lendo recursos do aparelho…");
  const [hardwareUnknown, setHardwareUnknown] = useState(deviceProfile.unknown);
  const [registeredModels, setRegisteredModels] = useState<LocalModelRecord[]>([]);
  const [modelDownloadStatus, setModelDownloadStatus] = useState("");
  const [modelDownloadBusy, setModelDownloadBusy] = useState(false);
  const [smartHomeStatus, setSmartHomeStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    listRegisteredModels().then(setRegisteredModels).catch(() => setRegisteredModels([]));
    localInferenceRuntime.getStatus().then((status) => setRuntimeStatus(status.available ? `Disponível · ${status.engine ?? "motor local"}` : status.reason)).catch(() => setRuntimeStatus("Runtime local indisponível."));
    getDeviceHardwareFacts().then((facts) => {
      if (facts.platform !== "android") {
        setHardwareStatus("Leitura nativa de hardware disponível primeiro no Android; esta plataforma ainda não tem coletor próprio.");
        return;
      }
      const assessment = assessLocalModel(facts);
      setHardwareUnknown([
        ...(facts.abi === null ? ["Arquitetura/ABI do processador"] : []),
        ...(facts.totalMemoryMb === null ? ["RAM total"] : []),
        ...(facts.availableMemoryMb === null ? ["RAM disponível no momento"] : []),
        ...(facts.freeStorageMb === null ? ["Armazenamento livre"] : []),
        "Modelo exato do processador e desempenho por núcleo",
        "GPU e aceleração de IA disponíveis para o runtime",
        "Temperatura e desempenho sustentado durante inferência",
      ]);
      const ram = facts.totalMemoryMb === null ? "RAM total não identificada" : `${(facts.totalMemoryMb / 1024).toFixed(1)} GB RAM total`;
      const available = facts.availableMemoryMb === null ? "RAM livre não identificada" : `${(facts.availableMemoryMb / 1024).toFixed(1)} GB disponíveis agora`;
      const storage = facts.freeStorageMb === null ? "armazenamento livre não identificado" : `${(facts.freeStorageMb / 1024).toFixed(1)} GB livres`;
      setHardwareStatus(`${ram} · ${available} · ${storage}. ${assessment.eligibleToAttempt ? "Requisitos preliminares do candidato atendidos; ainda não significa que o modelo rode bem." : assessment.reasons.join(" ")}`);
    }).catch(() => setHardwareStatus("Não foi possível ler os recursos nativos deste aparelho."));
    const protocols: SmartHomeProtocol[] = ["matter", "mqtt", "home-assistant"];
    Promise.all(protocols.map(async (protocol) => [protocol, await createUnavailableSmartHomeAdapter(protocol).getStatus()] as const)).then((results) => {
      setSmartHomeStatus(Object.fromEntries(results.map(([protocol, status]) => [protocol, status.reason])));
    }).catch(() => setSmartHomeStatus({ status: "Não foi possível consultar os adaptadores." }));
    AsyncStorage.getItem("ultron.weather.city.v1").then((city) => { if (city) setWeatherCity(city); }).catch(() => {});
    AsyncStorage.getItem(VOICE_CATALOG_KEY).then((raw) => {
      if (!raw) return;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setVoiceCatalog(parsed.filter((item): item is string => typeof item === "string"));
      } catch { /* Ignore invalid local catalog data. */ }
    }).catch(() => {});
    AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) {
        try { setPrefs({ ...DEFAULTS, ...JSON.parse(raw) }); } catch { /* Keep safe defaults for invalid stored data. */ }
      }
    }).finally(() => setLoaded(true));
  }, []);

  const update = (key: keyof Preferences, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  const saveVoiceCatalog = (next: string[]) => {
    const clean = Array.from(new Set(next.map((item) => item.trim()).filter((item) => item.length >= 2))).slice(0, 20);
    setVoiceCatalog(clean);
    AsyncStorage.setItem(VOICE_CATALOG_KEY, JSON.stringify(clean)).catch(() => {});
  };

  const addVoiceName = () => {
    const name = newVoiceName.trim();
    if (name.length < 2) {
      setVoiceCatalogStatus("Digite o nome da pessoa autorizada.");
      return;
    }
    if (voiceCatalog.some((item) => item.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setVoiceCatalogStatus("Esse nome já está no catálogo.");
      return;
    }
    saveVoiceCatalog([...voiceCatalog, name]);
    setNewVoiceName("");
    setVoiceCatalogStatus("Pessoa adicionada ao catálogo local.");
  };

  const removeVoiceName = (name: string) => {
    saveVoiceCatalog(voiceCatalog.filter((item) => item !== name));
    setVoiceCatalogStatus("Pessoa removida do catálogo local.");
  };

  const openAndroidPanel = (action: string) =>
    if (Platform.OS === "web") {
      Linking.openURL("https://support.google.com/android/answer/9083864").catch(() => {});
      return;
    }
    Linking.sendIntent(action).catch(() => Linking.openSettings().catch(() => {}));
  };

  const openAppSettings = () => Linking.openSettings().catch(() => {});

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" className="mb-6 self-start rounded-full bg-secondary px-4 py-2">
          <Text className="text-[14px] font-semibold text-foreground">‹ Voltar</Text>
        </Pressable>
        <Text className="text-[12px] font-semibold tracking-[3px] text-primary">ULTRON PRO</Text>
        <Text accessibilityRole="header" className="mt-2 text-[32px] font-light text-foreground">Configurações</Text>
        <Text className="mt-2 text-[15px] leading-6 text-muted-foreground">Personalize o assistente. Suas preferências ficam salvas neste aparelho.</Text>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">VOZ E EXPERIÊNCIA</Text>
        <SettingRow title="Resposta por voz" detail="Ler as respostas em português brasileiro." value={prefs.voice} onChange={(v) => update("voice", v)} />
        <SettingRow title="Vibração" detail="Permitir retorno tátil quando disponível." value={prefs.haptics} onChange={(v) => update("haptics", v)} />
        <SettingRow title="Manter tela ligada" detail="Preferência para manter a tela ativa enquanto usa o ULTRON." value={prefs.keepAwake} onChange={(v) => update("keepAwake", v)} />
        <SettingRow title="Ativação pela palavra ULTRON" detail="Escuta local contínua: o ULTRON só inicia uma resposta depois de ouvir a palavra de chamada." value={prefs.wakeWord} onChange={(v) => { if (v && voiceCatalog.length === 0) { setVoiceCatalogStatus("Cadastre pelo menos uma pessoa antes de ativar a chamada por voz."); return; } update("wakeWord", v); }} />
        <View className="mt-4 rounded-2xl border border-primary/30 bg-card p-4">
          <Text className="text-[16px] font-semibold text-foreground">Catálogo de pessoas autorizadas</Text>
          <Text className="mt-1 text-[13px] leading-5 text-muted-foreground">Nomes ficam salvos somente neste aparelho. O reconhecimento de quem fala ainda precisa de um modelo biométrico validado; por segurança, esta versão não finge que consegue identificar a pessoa pela voz.</Text>
          <View className="mt-3 flex-row items-center gap-2">
            <TextInput value={newVoiceName} onChangeText={setNewVoiceName} onSubmitEditing={addVoiceName} placeholder="Nome da pessoa" placeholderTextColor="#82909B" className="flex-1 rounded-xl border border-border bg-background px-3 py-3 text-foreground" />
            <Pressable accessibilityRole="button" onPress={addVoiceName} className="rounded-xl bg-primary px-4 py-3 active:opacity-70"><Text className="font-semibold text-background">Adicionar</Text></Pressable>
          </View>
          {voiceCatalog.map((name) => (
            <View key={name} className="mt-2 flex-row items-center justify-between rounded-xl border border-border px-3 py-2">
              <Text className="text-[14px] text-foreground">◉ {name}</Text>
              <Pressable accessibilityRole="button" onPress={() => removeVoiceName(name)}><Text className="text-[13px] font-semibold text-primary">Remover</Text></Pressable>
            </View>
          ))}
          {voiceCatalogStatus ? <Text className="mt-2 text-[12px] text-primary">{voiceCatalogStatus}</Text> : null}
        </View>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">CLIMA E LOCALIZAÇÃO</Text>
        <Text className="mb-2 text-[13px] leading-5 text-muted-foreground">Informe sua cidade. O ULTRON consulta a previsão atual pela internet sem precisar ativar o GPS.</Text>
        <TextInput value={weatherCity} onChangeText={setWeatherCity} placeholder="Ex.: Deodápolis, MS" placeholderTextColor="#82909B" className="mb-2 rounded-xl border border-border bg-card px-3 py-3 text-foreground" />
        <Pressable accessibilityRole="button" className="items-center rounded-xl border border-primary/60 px-4 py-3" onPress={() => {
          const city = weatherCity.trim();
          if (city.length < 2) { setTransferStatus("Informe uma cidade válida."); return; }
          AsyncStorage.setItem("ultron.weather.city.v1", city).then(() => setTransferStatus("Cidade salva. O clima será atualizado na tela inicial.")).catch(() => setTransferStatus("Não consegui salvar a cidade."));
        }}>
          <Text className="font-semibold text-primary">Salvar cidade do clima</Text>
        </Pressable>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">EQUIPE DE AGENTES</Text>
        <View className="rounded-2xl border border-border bg-card p-4">
          <Text className="text-[13px] leading-5 text-muted-foreground">Um ULTRON central encaminha cada pedido ao especialista adequado. Os agentes ativos usam recursos locais; os limitados aparecem identificados sem fingir que já estão conectados.</Text>
          {agents.map((agent) => (
            <View key={agent.id} className="border-t border-border py-3">
              <View className="flex-row items-center justify-between gap-2">
                <Text className="text-[14px] font-semibold text-foreground">{agent.name}</Text>
                <Text className={agent.status === "active" ? "text-[11px] font-semibold text-primary" : "text-[11px] font-semibold text-muted-foreground"}>{agent.status === "active" ? "ATIVO" : "LIMITADO"}</Text>
              </View>
              <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">{agent.mission}</Text>
              <Text className="mt-1 text-[11px] leading-4 text-muted-foreground">Capacidade: {agent.capability}</Text>
            </View>
          ))}
          <Text className="mt-2 text-[11px] leading-4 text-muted-foreground">Esta é uma equipe inicial de agentes de ferramentas e regras, não um grupo de LLMs independentes. O modelo generativo opcional atende conversa geral; execução autônoma geral ainda não está disponível.</Text>
        </View>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">CÉREBRO DO APARELHO</Text>
        <View className="rounded-2xl border border-primary/30 bg-card p-4">
          <Text className="text-[15px] font-semibold text-foreground">ULTRON local-first</Text>
          <Text className="mt-2 text-[13px] leading-5 text-muted-foreground">Cada dispositivo compatível executa sua própria instância do ULTRON e guarda seus dados localmente. Recursos como clima e pesquisa precisam de internet. O notebook é apenas ferramenta de desenvolvimento e instalação.</Text>
          <Text className="mt-3 text-[12px] font-semibold text-foreground">Motor de IA local</Text>
          <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">{runtimeStatus}</Text>
          <Text className="mt-2 text-[12px] leading-5 text-muted-foreground">{hardwareStatus}</Text>
          <Text className="mt-2 text-[12px] font-semibold text-foreground">Gerenciador de modelos</Text>
          <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">{registeredModels.length === 0 ? "Nenhum modelo local registrado neste aparelho." : `${registeredModels.length} modelo(s) registrado(s): ${registeredModels.map((model) => model.displayName).join(", ")}.`}</Text>
          <Text className="mt-3 text-[13px] font-semibold text-foreground">{QWEN_LOCAL_MODEL.name}</Text>
          <Text className="mt-4 text-[13px] font-semibold text-foreground">{NEMOTRON_3_ULTRA.name}</Text>
          <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">Agente adicional de raciocínio · {NEMOTRON_3_ULTRA.parameters} · contexto de {NEMOTRON_3_ULTRA.context}. Está catalogado como provedor opcional; não será baixado para o celular.</Text>
          <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">Modelo oficial · {QWEN_LOCAL_MODEL.displaySize} · licença Apache 2.0. O download usa internet e espaço livre no armazenamento.</Text>
          <Pressable accessibilityRole="button" disabled={modelDownloadBusy || Platform.OS === "web"} className="mt-3 items-center rounded-xl bg-primary px-4 py-3 disabled:opacity-50" onPress={() => {
            Alert.alert("Baixar modelo local?", "Será baixado um arquivo de aproximadamente 397 MB. Use Wi-Fi e confirme que há espaço livre. O arquivo ficará pendente até a verificação SHA-256.", [
              { text: "Agora não", style: "cancel" },
              { text: "Baixar modelo", onPress: async () => {
                setModelDownloadBusy(true);
                setModelDownloadStatus("Preparando download…");
                try {
                  const result = await downloadModelToStaging((fraction) => setModelDownloadStatus(fraction === null ? "Baixando modelo…" : "Baixando: " + Math.round(fraction * 100) + "%"));
                  setModelDownloadStatus("Download recebido (" + (result.bytes / 1024 / 1024).toFixed(1) + " MB). Arquivo pendente: ainda não foi verificado nem ativado.");
                } catch (error) {
                  setModelDownloadStatus(error instanceof Error ? error.message : "Falha no download.");
                } finally { setModelDownloadBusy(false); }
              } },
            ]);
          }}>
            <Text className="font-semibold text-primary-foreground">{modelDownloadBusy ? "Baixando modelo…" : "Baixar modelo de IA local"}</Text>
          </Pressable>
          {modelDownloadStatus ? <Text accessibilityLiveRegion="polite" className="mt-2 text-[12px] leading-5 text-muted-foreground">{modelDownloadStatus}</Text> : null}
          <Text className="mt-2 text-[11px] leading-4 text-muted-foreground">O download não registra nem executa o arquivo. A validação SHA-256, integração com o motor e teste real no Android ainda são necessários. Nenhum download acontece sem sua confirmação.</Text>
        </View>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">CASA INTELIGENTE · PREPARAÇÃO</Text>
        <View className="rounded-2xl border border-primary/30 bg-card p-4">
          <Text className="text-[15px] font-semibold text-foreground">ULTRON Smart Home</Text>
          <Text className="mt-2 text-[13px] leading-5 text-muted-foreground">Arquitetura planejada para descobrir, cadastrar e controlar aparelhos compatíveis a partir do próprio dispositivo ULTRON. Ainda não há integração de automação residencial ativa nesta versão.</Text>
          {[
            ["Matter", "Padrão prioritário para interoperabilidade local entre marcas."],
            ["Wi-Fi e Bluetooth LE", "Rede local e configuração/pareamento quando o aparelho e o sistema permitirem."],
            ["MQTT", "Integração opcional com sensores, controladores e plataformas compatíveis."],
            ["Home Assistant", "Possível integração local para reunir aparelhos de diferentes fabricantes."],
          ].map(([name, detail]) => (
            <View key={name} className="border-t border-border py-3">
              <Text className="text-[13px] font-semibold text-foreground">{name} · planejado</Text>
              <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">{detail}</Text>
            </View>
          ))}
          <Text className="mt-2 text-[11px] leading-4 text-muted-foreground">Nenhum aparelho é controlado ainda. A conexão exigirá compatibilidade real, autorização explícita, descoberta segura e confirmação para ações sensíveis como fechaduras, alarmes e portões. O notebook não será servidor obrigatório.</Text>
          {Object.entries(smartHomeStatus).map(([protocol, status]) => (
            <Text key={protocol} className="mt-1 text-[11px] text-muted-foreground">{protocol.toUpperCase()}: {status}</Text>
          ))}
        </View>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">BACKUP E TRANSFERÊNCIA</Text>
        <Text className="mb-3 text-[13px] leading-5 text-muted-foreground">Exporte suas preferências, cidade, notas e tarefas para transferir ao notebook ou a outro celular. O backup não inclui credenciais.</Text>
        <Pressable accessibilityRole="button" className="mb-3 items-center rounded-xl bg-primary px-4 py-3" onPress={async () => {
          try {
            const keys = [KEY, "ultron.notes-and-tasks.v1", "ultron.weather.city.v1"];
            const values = await AsyncStorage.multiGet(keys);
            const backup = { format: "ultron-backup", version: 1, createdAt: new Date().toISOString(), data: Object.fromEntries(values) };
            const result = await Share.share({ title: "Backup ULTRON", message: JSON.stringify(backup, null, 2) });
            setTransferStatus(result.action === Share.sharedAction ? "Backup preparado para compartilhar." : "Compartilhamento cancelado.");
          } catch { setTransferStatus("Não foi possível preparar o backup."); }
        }}>
          <Text className="font-semibold text-primary-foreground">Exportar backup para notebook</Text>
        </Pressable>
        <Text className="mb-1 text-[13px] font-semibold text-foreground">Importar backup (cole o conteúdo JSON)</Text>
        <TextInput value={transferText} onChangeText={setTransferText} multiline autoCapitalize="none" placeholder="Cole aqui o backup exportado..." placeholderTextColor="#82909B" className="mb-2 min-h-[110px] rounded-xl border border-border bg-card px-3 py-3 text-foreground" />
        <Pressable accessibilityRole="button" className="items-center rounded-xl border border-primary/60 px-4 py-3" onPress={() => {
          try {
            const parsed = JSON.parse(transferText) as { format?: string; version?: number; data?: Record<string, string | null> };
            if (parsed.format !== "ultron-backup" || parsed.version !== 1 || !parsed.data || typeof parsed.data !== "object") throw new Error("Formato de backup inválido.");
            const allowed = [KEY, "ultron.notes-and-tasks.v1", "ultron.weather.city.v1"];
            const pairs: [string, string][] = [];
            for (const key of allowed) {
              const value = parsed.data[key];
              if (typeof value === "string") {
                if (key === KEY) {
                  const prefs = JSON.parse(value);
                  if (!prefs || typeof prefs !== "object" || typeof prefs.voice !== "boolean" || typeof prefs.haptics !== "boolean" || typeof prefs.keepAwake !== "boolean" || typeof prefs.wakeWord !== "boolean") throw new Error("Preferências inválidas no backup.");
                }
                if (key === "ultron.notes-and-tasks.v1") {
                  const notes = JSON.parse(value);
                  if (!Array.isArray(notes) || notes.some((item) => !item || typeof item.id !== "string" || !["note", "task"].includes(item.kind) || typeof item.title !== "string" || typeof item.done !== "boolean" || typeof item.createdAt !== "number")) throw new Error("Notas ou tarefas inválidas no backup.");
                }
                pairs.push([key, value]);
              }
            }
            void AsyncStorage.multiSet(pairs).then(() => {
              setTransferStatus("Backup importado. Volte à tela inicial para atualizar os dados.");
              const city = parsed.data?.["ultron.weather.city.v1"];
              if (typeof city === "string") setWeatherCity(city);
            }).catch(() => setTransferStatus("Falha ao gravar o backup neste aparelho."));
          } catch (error) {
            setTransferStatus(error instanceof Error ? error.message : "Backup inválido.");
          }
        }}>
          <Text className="font-semibold text-primary">Restaurar neste aparelho</Text>
        </Pressable>
        {transferStatus ? <Text accessibilityLiveRegion="polite" className="mt-2 text-[12px] text-muted-foreground">{transferStatus}</Text> : null}

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">ANÁLISE AUTOMÁTICA DO APARELHO</Text>
        <View className="rounded-2xl border border-primary/40 bg-card p-4">
          <Text className="text-[15px] font-semibold text-foreground">{deviceProfile.name}</Text>
          <Text className="mt-1 text-[12px] text-muted-foreground">{deviceProfile.platform.toUpperCase()} · Sistema {deviceProfile.osVersion} · {deviceProfile.formFactor === "tablet" ? "Tablet" : deviceProfile.formFactor === "phone" ? "Celular" : deviceProfile.formFactor === "computer" ? "Computador/navegador" : "Formato não identificado"}</Text>
          <Text className="mt-1 text-[12px] text-muted-foreground">{deviceProfile.screen}{deviceProfile.androidApi !== null ? ` · Android API ${deviceProfile.androidApi}` : ""}</Text>
          <View className="mt-3 rounded-xl bg-secondary p-3">
            <Text className="text-[13px] font-bold text-foreground">Recomendado: {deviceProfile.recommendation}</Text>
            <Text className="mt-2 text-[12px] font-semibold text-foreground">{deviceProfile.recommendedWorkloads.length} grupos de recursos indicados</Text>
            {deviceProfile.recommendedWorkloads.map((item, index) => (
              <Text key={item} className="mt-1 text-[12px] leading-5 text-muted-foreground">{index + 1}. {item}</Text>
            ))}
          </View>
          <View className="mt-3 rounded-xl border border-border p-3">
            <Text className="text-[13px] font-semibold text-foreground">Opção mais forte: {deviceProfile.strongerOption}</Text>
            <Text className="mt-1 text-[12px] leading-5 text-muted-foreground">Não recomendado neste momento. {deviceProfile.strongerWarning}</Text>
          </View>
          <Text className="mt-3 text-[12px] font-semibold text-foreground">O que o sistema ainda não consegue medir</Text>
          {hardwareUnknown.map((item) => <Text key={item} className="mt-1 text-[12px] text-muted-foreground">• {item}</Text>)}
          <Text className="mt-3 text-[11px] leading-4 text-muted-foreground">A análise usa informações que o sistema operacional disponibiliza. Ela não instala modelos nem altera o desempenho do aparelho. Celulares e tablets recebem a mesma avaliação; a interface se adapta ao tamanho da tela.</Text>
        </View>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">DISPOSITIVO</Text>
        <SystemRow title="Wi-Fi" detail="Abrir o painel de redes sem fio do Android." onPress={() => openAndroidPanel("android.settings.WIFI_SETTINGS")} />
        <SystemRow title="Bluetooth" detail="Conectar fones e outros acessórios." onPress={() => openAndroidPanel("android.settings.BLUETOOTH_SETTINGS")} />
        <SystemRow title="Som" detail="Ajustar volume e sons do aparelho." onPress={() => openAndroidPanel("android.settings.SOUND_SETTINGS")} />
        <SystemRow title="Tela" detail="Ajustar brilho e tempo para desligar a tela." onPress={() => openAndroidPanel("android.settings.DISPLAY_SETTINGS")} />
        <SystemRow title="Bateria e energia" detail="Consultar bateria e economia de energia." onPress={() => openAndroidPanel("android.settings.BATTERY_SAVER_SETTINGS")} />
        <SystemRow title="Permissões do aplicativo" detail="Gerenciar microfone, notificações e outras permissões do ULTRON." onPress={openAppSettings} />

        <View className="mt-8 rounded-2xl border border-border bg-card p-4">
          <Text className="text-[15px] font-semibold text-foreground">Controle seguro</Text>
          <Text className="mt-2 text-[13px] leading-5 text-muted-foreground">O ULTRON abre os painéis oficiais do Android. O próprio sistema controla as alterações e pode mostrar uma confirmação. A chamada por “ULTRON” usa o reconhecimento local do aparelho e pode ser desligada a qualquer momento.</Text>
          {!loaded ? <Text className="mt-2 text-[12px] text-muted-foreground">Carregando preferências…</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}
