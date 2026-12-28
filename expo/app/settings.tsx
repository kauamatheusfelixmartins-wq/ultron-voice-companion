import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { getOnlineBrainConfig, setOnlineBrainConfig } from "@/lib/onlineBrainSession";
import { Alert, Linking, Platform, Pressable, ScrollView, Share, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Preferences = { voice: boolean; haptics: boolean; keepAwake: boolean; wakeWord: boolean };
const KEY = "ultron.preferences.v1";
const DEFAULTS: Preferences = { voice: true, haptics: true, keepAwake: true, wakeWord: false };
const ONLINE_ENDPOINT_KEY = "ultron.online.endpoint.v1";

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
  const [onlineEndpoint, setOnlineEndpoint] = useState("");
  const [onlineToken, setOnlineToken] = useState("");
  const [onlineStatus, setOnlineStatus] = useState("Não configurado nesta sessão.");
  const [weatherCity, setWeatherCity] = useState("Deodápolis, MS");
  const [transferText, setTransferText] = useState("");
  const [transferStatus, setTransferStatus] = useState("");

  useEffect(() => {
    AsyncStorage.getItem(ONLINE_ENDPOINT_KEY).then((endpoint) => { if (endpoint) setOnlineEndpoint(endpoint); }).catch(() => {});
    AsyncStorage.getItem("ultron.weather.city.v1").then((city) => { if (city) setWeatherCity(city); }).catch(() => {});
    const active = getOnlineBrainConfig();
    if (active) { setOnlineEndpoint(active.endpoint); setOnlineStatus("Cérebro online configurado nesta sessão."); }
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

  const openAndroidPanel = (action: string) => {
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
        <SettingRow title="Ativação pela palavra ULTRON" detail="Ainda não disponível. O microfone não fica ouvindo em segundo plano." value={false} onChange={() => {}} disabled />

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

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">CÉREBRO ONLINE</Text>
        <Text className="mb-3 text-[13px] leading-5 text-muted-foreground">Conecte sua ponte HTTPS com Ollama. O token fica somente na memória desta sessão e será solicitado novamente quando o aplicativo reiniciar.</Text>
        <Text className="mb-1 text-[13px] font-semibold text-foreground">Endereço HTTPS do servidor</Text>
        <TextInput value={onlineEndpoint} onChangeText={setOnlineEndpoint} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://seu-servidor.example" placeholderTextColor="#82909B" className="mb-3 rounded-xl border border-border bg-card px-3 py-3 text-foreground" />
        <Text className="mb-1 text-[13px] font-semibold text-foreground">Token de acesso</Text>
        <TextInput value={onlineToken} onChangeText={setOnlineToken} autoCapitalize="none" autoCorrect={false} secureTextEntry placeholder="Cole o token do servidor" placeholderTextColor="#82909B" className="mb-3 rounded-xl border border-border bg-card px-3 py-3 text-foreground" />
        <Pressable accessibilityRole="button" className="mb-2 items-center rounded-xl bg-primary px-4 py-3" onPress={() => {
          const endpoint = onlineEndpoint.trim().replace(/\/+$/, "");
          if (!/^https:\/\//i.test(endpoint) || !onlineToken.trim()) { setOnlineStatus("Informe um endereço HTTPS e o token."); return; }
          setOnlineEndpoint(endpoint);
          setOnlineBrainConfig({ endpoint, token: onlineToken.trim(), model: "qwen3:4b" });
          AsyncStorage.setItem(ONLINE_ENDPOINT_KEY, endpoint).catch(() => {});
          setOnlineToken("");
          setOnlineStatus("Credenciais ativas somente até fechar o aplicativo.");
        }}>
          <Text className="font-semibold text-white">Conectar cérebro online</Text>
        </Pressable>
        <Pressable accessibilityRole="button" className="mb-2 self-start rounded-lg px-2 py-2" onPress={() => {
          setOnlineBrainConfig(null);
          setOnlineToken("");
          setOnlineStatus("Cérebro online desconectado.");
        }}>
          <Text className="text-[13px] font-semibold text-muted-foreground">Desconectar cérebro online</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" className="text-[12px] text-muted-foreground">{onlineStatus}</Text>

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">BACKUP E TRANSFERÊNCIA</Text>
        <Text className="mb-3 text-[13px] leading-5 text-muted-foreground">Exporte suas preferências, cidade, notas e tarefas para compartilhar com o notebook. O token do servidor e credenciais não entram no backup.</Text>
        <Pressable accessibilityRole="button" className="mb-3 items-center rounded-xl bg-primary px-4 py-3" onPress={async () => {
          try {
            const keys = [KEY, "ultron.notes-and-tasks.v1", "ultron.weather.city.v1", ONLINE_ENDPOINT_KEY];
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
            const allowed = [KEY, "ultron.notes-and-tasks.v1", "ultron.weather.city.v1", ONLINE_ENDPOINT_KEY];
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

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">DISPOSITIVO</Text>
        <SystemRow title="Wi-Fi" detail="Abrir o painel de redes sem fio do Android." onPress={() => openAndroidPanel("android.settings.WIFI_SETTINGS")} />
        <SystemRow title="Bluetooth" detail="Conectar fones e outros acessórios." onPress={() => openAndroidPanel("android.settings.BLUETOOTH_SETTINGS")} />
        <SystemRow title="Som" detail="Ajustar volume e sons do aparelho." onPress={() => openAndroidPanel("android.settings.SOUND_SETTINGS")} />
        <SystemRow title="Tela" detail="Ajustar brilho e tempo para desligar a tela." onPress={() => openAndroidPanel("android.settings.DISPLAY_SETTINGS")} />
        <SystemRow title="Bateria e energia" detail="Consultar bateria e economia de energia." onPress={() => openAndroidPanel("android.settings.BATTERY_SAVER_SETTINGS")} />
        <SystemRow title="Permissões do aplicativo" detail="Gerenciar microfone, notificações e outras permissões do ULTRON." onPress={openAppSettings} />

        <View className="mt-8 rounded-2xl border border-border bg-card p-4">
          <Text className="text-[15px] font-semibold text-foreground">Controle seguro</Text>
          <Text className="mt-2 text-[13px] leading-5 text-muted-foreground">O ULTRON abre os painéis oficiais do Android. O próprio sistema controla as alterações e pode mostrar uma confirmação. A ativação por palavra ainda não está implementada.</Text>
          {!loaded ? <Text className="mt-2 text-[12px] text-muted-foreground">Carregando preferências…</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}
