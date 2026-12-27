import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Preferences = { voice: boolean; haptics: boolean; keepAwake: boolean; wakeWord: boolean };
const KEY = "ultron.preferences.v1";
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

  useEffect(() => {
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

  const openSystemSettings = () => {
    if (Platform.OS === "web") {
      Linking.openURL("https://support.google.com/android/answer/9083864").catch(() => {});
      return;
    }
    Linking.openSettings().catch(() => {});
  };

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

        <Text className="mb-1 mt-8 text-[12px] font-bold tracking-[2px] text-primary">DISPOSITIVO</Text>
        <SystemRow title="Wi-Fi, Bluetooth e som" detail="Abrir as configurações do Android para conectar redes e acessórios." onPress={openSystemSettings} />
        <SystemRow title="Permissões do aplicativo" detail="Gerenciar microfone, notificações e outras permissões do ULTRON." onPress={openSystemSettings} />
        <SystemRow title="Tela e energia" detail="Ajustar brilho, bloqueio de tela e economia de bateria no Android." onPress={openSystemSettings} />

        <View className="mt-8 rounded-2xl border border-border bg-card p-4">
          <Text className="text-[15px] font-semibold text-foreground">Controle seguro</Text>
          <Text className="mt-2 text-[13px] leading-5 text-muted-foreground">O ULTRON abre os painéis oficiais do Android. O próprio sistema controla as alterações e pode mostrar uma confirmação. A ativação por palavra ainda não está implementada.</Text>
          {!loaded ? <Text className="mt-2 text-[12px] text-muted-foreground">Carregando preferências…</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}
