import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as Voice from "expo-speech";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";

import { answerLocally, clearedReply, dueText, listReply, parseCommand, type Reminder } from "@/lib/brain";
import { routeToAgent, routeToAgents } from "@/lib/agentRouter";
import { localInferenceRuntime } from "@/lib/localInference";
import { askOnlineBrain } from "@/lib/onlineBrain";
import { getOnlineBrainConfig } from "@/lib/onlineBrainSession";
import { formatLocalMemory, normalizeMemoryText, parseLocalMemoryCommand, type LocalMemoryEntry } from "@/lib/localMemory";
import { formatResearchResult, researchWeb } from "@/lib/researcher";
import { getCurrentWeather, type WeatherSnapshot } from "@/lib/weather";
import { Speech, useSpeechRecognitionEvent } from "@/lib/speech";
import { useThemeColors } from "@/lib/theme";

type Phase = "idle" | "listening" | "thinking" | "speaking";

const KEEP_AWAKE_TAG = "ultron";
const PREFERENCES_KEY = "ultron.preferences.v1";
const REMINDERS_KEY = "ultron.reminders.v1";
const LOCAL_MEMORY_KEY = "ultron.local-memory.v1";
const AUTHORIZATION_KEY = "ultron.processing-consent.v1";
const PROFILE_KEY = "ultron.local-profile.v1";
type StoredReminder = Reminder & { notificationId?: string };
type Preferences = { voice: boolean; haptics: boolean; keepAwake: boolean; wakeWord: boolean };
const DEFAULT_PREFERENCES: Preferences = { voice: true, haptics: true, keepAwake: true, wakeWord: false };
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const STATUS: Record<Phase, string> = {
  idle: "Aguardando você",
  listening: "Ouvindo…",
  thinking: "Pensando…",
  speaking: "Falando…",
};

function Avatar3D({ phase }: { phase: Phase }) {
  const colors = useThemeColors();
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [float]);
  const glow = phase === "idle" ? colors.primary : colors.foreground;
  return (
    <View className="items-center justify-center" style={{ width: 230, height: 230 }}>
      <Animated.View style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [3, -3] }) }] }}>
      <Svg width="230" height="230" viewBox="0 0 230 230" accessible accessibilityRole="image" accessibilityLabel={`Avatar 3D do ULTRON. ${STATUS[phase]}`}>
        <Defs>
          <RadialGradient id="avatarAura" cx="50%" cy="48%" r="54%">
            <Stop offset="0" stopColor={glow} stopOpacity="0.28" />
            <Stop offset="1" stopColor={glow} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="helmet" cx="38%" cy="24%" r="78%">
            <Stop offset="0" stopColor="#D9F7FF" />
            <Stop offset="0.28" stopColor="#5CAFCB" />
            <Stop offset="0.7" stopColor="#173B59" />
            <Stop offset="1" stopColor="#071321" />
          </RadialGradient>
          <RadialGradient id="face" cx="38%" cy="25%" r="80%">
            <Stop offset="0" stopColor="#B8D9E5" />
            <Stop offset="0.5" stopColor="#547D91" />
            <Stop offset="1" stopColor="#142B3B" />
          </RadialGradient>
        </Defs>
        <Ellipse cx="115" cy="116" rx="108" ry="108" fill="url(#avatarAura)" />
        <Ellipse cx="115" cy="205" rx="62" ry="13" fill="#16B9E8" opacity="0.16" />
        <Path d="M47 202 Q53 164 82 157 L148 157 Q177 164 183 202 Q115 225 47 202Z" fill="url(#helmet)" stroke="#75DDF7" strokeOpacity="0.65" strokeWidth="2" />
        <Path d="M72 183 Q115 165 158 183 L170 211 Q115 230 60 211Z" fill="#0B1D2C" stroke="#4CCCF0" strokeOpacity="0.5" />
        <Path d="M48 98 Q43 31 115 24 Q187 31 182 98 L174 147 Q164 177 115 181 Q66 177 56 147Z" fill="url(#helmet)" stroke="#83E5FF" strokeWidth="2" />
        <Path d="M64 91 Q66 47 115 42 Q164 47 166 91 L159 139 Q151 163 115 166 Q79 163 71 139Z" fill="url(#face)" stroke="#A7E9FA" strokeOpacity="0.7" />
        <Path d="M77 104 Q94 88 108 103" fill="none" stroke="#061B2B" strokeWidth="9" strokeLinecap="round" />
        <Path d="M122 103 Q136 88 153 104" fill="none" stroke="#061B2B" strokeWidth="9" strokeLinecap="round" />
        <Path d="M80 104 Q94 96 106 105" fill="none" stroke="#69E8FF" strokeWidth="4" strokeLinecap="round" />
        <Path d="M124 105 Q137 96 150 104" fill="none" stroke="#69E8FF" strokeWidth="4" strokeLinecap="round" />
        <Path d="M115 111 L108 132 L120 135" fill="none" stroke="#173447" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M94 147 Q115 155 136 147" fill="none" stroke="#B8F2FF" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
        <Path d="M49 88 L32 112 L47 143 M181 88 L198 112 L183 143" fill="none" stroke="#61DDF8" strokeWidth="5" strokeLinecap="round" />
        <Circle cx="115" cy="29" r="7" fill="#BDF6FF" />
        <Path d="M78 54 Q115 34 152 54" fill="none" stroke="#E0FAFF" strokeOpacity="0.55" strokeWidth="2" />
      </Svg>
      </Animated.View>
    </View>
  );
}

const STAR_FIELD = [
  { label: "Comandante", x: "10%", y: "14%", size: 6 },
  { label: "Pesquisador", x: "88%", y: "18%", size: 5 },
  { label: "Memória", x: "22%", y: "34%", size: 4 },
  { label: "Casa inteligente", x: "79%", y: "37%", size: 6 },
  { label: "Programador", x: "8%", y: "58%", size: 5 },
  { label: "Criador", x: "91%", y: "62%", size: 4 },
  { label: "Analista", x: "18%", y: "78%", size: 5 },
  { label: "Financeiro", x: "83%", y: "82%", size: 6 },
  { label: "Planejador", x: "50%", y: "12%", size: 4 },
  { label: "Comunicador", x: "52%", y: "88%", size: 5 },
  { label: "ULTRON", x: "50%", y: "50%", size: 4 },
] as const;

function StarField() {
  const [hovered, setHovered] = useState("");
  return (
    <View pointerEvents="box-none" className="absolute inset-0 z-0">
      {STAR_FIELD.map((star) => (
        <Pressable
          key={star.label}
          accessibilityRole="button"
          accessibilityLabel={`Agente ${star.label}`}
          onHoverIn={() => setHovered(star.label)}
          onHoverOut={() => setHovered("")}
          style={{
            position: "absolute",
            left: star.x,
            top: star.y,
            width: 44,
            height: 44,
            marginLeft: -22,
            marginTop: -22,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#7DEBFF", fontSize: star.size * 2, textShadowColor: "#40D8FF", textShadowRadius: 12 }}>✦</Text>
          {hovered === star.label ? (
            <View className="absolute top-9 rounded-full border border-primary/40 bg-card/95 px-3 py-1">
              <Text className="text-[11px] font-semibold text-foreground">{star.label}</Text>
            </View>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

export default function ULTRONScreen() {
  const insets = useSafeAreaInsets();
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("");
  const [activeAgent, setActiveAgent] = useState("");
  const [typedInput, setTypedInput] = useState("");
  const [notice, setNotice] = useState("");
  const [primer, setPrimer] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [authorizationLoaded, setAuthorizationLoaded] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [profileName, setProfileName] = useState("");
  const authorizedRef = useRef(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem(PREFERENCES_KEY).then((raw) => {
      if (!active) return;
      if (raw) {
        try { setPreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(raw) }); } catch { setPreferences(DEFAULT_PREFERENCES); }
      } else {
        setPreferences(DEFAULT_PREFERENCES);
      }
      setPreferencesLoaded(true);
    }).catch(() => { if (active) setPreferencesLoaded(true); });
    return () => { active = false; };
  }, []));

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(PROFILE_KEY).then((profile) => { if (active && profile) setProfileName(profile); }).catch(() => {});
    AsyncStorage.getItem(AUTHORIZATION_KEY).then((value) => {
      if (!active) return;
      const granted = value === "accepted-v1";
      authorizedRef.current = granted;
      setAuthorized(granted);
      setAuthorizationLoaded(true);
    }).catch(() => {
      if (active) setAuthorizationLoaded(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherMessage, setWeatherMessage] = useState("Configure sua cidade nas configurações.");
  useFocusEffect(useCallback(() => {
    let active = true;
    const loadWeather = async () => {
      const city = await AsyncStorage.getItem("ultron.weather.city.v1").catch(() => null);
      if (!active) return;
      if (!city?.trim()) {
        setWeatherMessage("Configure sua cidade nas configurações.");
        setWeather(null);
        return;
      }
      try {
        const current = await getCurrentWeather(city);
        if (!active) return;
        setWeather(current);
        setWeatherMessage("");
      } catch (error) {
        if (!active) return;
        setWeatherMessage(error instanceof Error ? error.message : "Não foi possível consultar o clima.");
      }
    };
    void loadWeather();
    const interval = setInterval(() => { void loadWeather(); }, 30 * 60 * 1000);
    return () => { active = false; clearInterval(interval); };
  }, []));

  const phaseRef = useRef<Phase>("idle");
  const heardRef = useRef("");
  const wakeWordRef = useRef(false);
  const wakeLastCommandRef = useRef("");

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  // Respect the saved preference; do not keep the phone awake when the user turns it off.
  useEffect(() => {
    if (!preferencesLoaded) return;
    if (preferences.keepAwake) activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    else deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
  }, [preferences.keepAwake, preferencesLoaded]);
  const startWakeListening = useCallback(() => {
    if (!wakeWordRef.current || !Speech || Platform.OS === "web") return;
    try {
      Speech.ExpoSpeechRecognitionModule.start({ lang: "pt-BR", interimResults: true, continuous: true });
    } catch {
      setNotice("O modo de escuta da palavra ULTRON não está disponível neste aparelho.");
    }
  }, []);

  useEffect(() => {
    wakeWordRef.current = false;
    if (!preferencesLoaded || !authorizationLoaded || !authorized || !preferences.wakeWord || !Speech || Platform.OS === "web") return;
    let cancelled = false;
    const enableWakeWord = async () => {
      try {
        const permission = await Speech.ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (cancelled) return;
        if (!permission.granted) {
          setNotice("Permita o microfone para ativar a palavra ULTRON.");
          return;
        }
        wakeWordRef.current = true;
        setNotice("Microfone protegido ativo. Diga ULTRON para chamar a equipe.");
        startWakeListening();
      } catch {
        if (!cancelled) setNotice("Não consegui ativar a escuta da palavra ULTRON.");
      }
    };
    void enableWakeWord();
    return () => {
      cancelled = true;
      wakeWordRef.current = false;
      Speech?.ExpoSpeechRecognitionModule.stop();
    };
  }, [authorizationLoaded, authorized, preferences.wakeWord, preferencesLoaded, startWakeListening]);

  useEffect(() => () => {
    deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    Voice.stop().catch(() => {});
  }, []);

  const respond = useCallback(
    async (text: string) => {
      if (!authorizedRef.current) {
        setNotice("Autorize o processamento nas configurações iniciais antes de conversar com o ULTRON.");
        return;
      }
      setPhase("thinking");
      // O núcleo padrão responde no próprio aparelho; não depende de servidor, token ou internet.
      const team = routeToAgents(text);
      const agent = team.find((item) => item.id !== "commander" && item.id !== "communicator") ?? routeToAgent(text);
      setActiveAgent(team.map((item) => item.name).join(" · "));
      setNotice("");
      let answer = answerLocally(text);
      if (agent.id === "researcher") {
        try {
          const result = await researchWeb(text);
          answer = formatResearchResult(result);
          if (result.warnings.length) setNotice("Pesquisa parcial: algumas fontes não responderam.");
        } catch (error) {
          answer = error instanceof Error ? error.message : "Não consegui concluir a pesquisa agora."; 
          setNotice("O Pesquisador precisa de conexão com a internet.");
        }
      } else if (agent.id === "memory") {
        const command = parseLocalMemoryCommand(text);
        const raw = await AsyncStorage.getItem(LOCAL_MEMORY_KEY).catch(() => null);
        let entries: LocalMemoryEntry[] = [];
        try {
          const parsed: unknown = raw ? JSON.parse(raw) : [];
          if (Array.isArray(parsed)) entries = parsed.filter((item): item is LocalMemoryEntry =>
            !!item && typeof item.id === "string" && typeof item.text === "string" && typeof item.createdAt === "number");
        } catch { entries = []; }
        if (command.type === "save") {
          const duplicate = entries.some((entry) => normalizeMemoryText(entry.text) === normalizeMemoryText(command.text));
          if (duplicate) answer = "Essa informação já está guardada na minha memória local."; 
          else {
            entries.push({ id: "memory-" + Date.now(), text: command.text, createdAt: Date.now() });
            await AsyncStorage.setItem(LOCAL_MEMORY_KEY, JSON.stringify(entries));
            answer = "Pronto. Guardei essa informação na memória deste aparelho."; 
          }
        } else if (command.type === "list") answer = formatLocalMemory(entries);
        else if (command.type === "clear") {
          await AsyncStorage.removeItem(LOCAL_MEMORY_KEY);
          answer = "Apaguei as informações da memória local do ULTRON."; 
        } else if (command.type === "forget") {
          const needle = normalizeMemoryText(command.text);
          const remaining = entries.filter((entry) => !normalizeMemoryText(entry.text).includes(needle));
          const removed = entries.length - remaining.length;
          await AsyncStorage.setItem(LOCAL_MEMORY_KEY, JSON.stringify(remaining));
          answer = removed ? "Apaguei " + removed + " informação(ões) correspondente(s) da memória local." : "Não encontrei essa informação na memória local."; 
        } else answer = "Posso guardar uma informação quando você disser: lembre que ...; mostrar o que guardei ou apagar uma informação específica."; 
      } else if (agent.id === "planner") {
        const command = parseCommand(text);
        if (command?.type === "unclear") {
          answer = command.reply;
        } else if (command?.type === "list") {
          const raw = await AsyncStorage.getItem(REMINDERS_KEY).catch(() => null);
          let reminders: StoredReminder[] = [];
          try { reminders = raw ? JSON.parse(raw) as StoredReminder[] : []; } catch { reminders = []; }
          answer = listReply(reminders);
        } else if (command?.type === "clear") {
          const raw = await AsyncStorage.getItem(REMINDERS_KEY).catch(() => null);
          let reminders: StoredReminder[] = [];
          try { reminders = raw ? JSON.parse(raw) as StoredReminder[] : []; } catch { reminders = []; }
          if (Platform.OS !== "web") {
            await Promise.all(reminders.map((item) => item.notificationId
              ? Notifications.cancelScheduledNotificationAsync(item.notificationId).catch(() => {})
              : Promise.resolve()));
          }
          await AsyncStorage.setItem(REMINDERS_KEY, "[]");
          answer = clearedReply(reminders.length);
        } else if (command?.type === "create") {
          const raw = await AsyncStorage.getItem(REMINDERS_KEY).catch(() => null);
          let reminders: StoredReminder[] = [];
          try { reminders = raw ? JSON.parse(raw) as StoredReminder[] : []; } catch { reminders = []; }
          const reminder: StoredReminder = {
            id: `reminder-${Date.now()}`,
            kind: command.kind,
            label: command.label,
            at: command.at.getTime(),
          };
          if (Platform.OS !== "web" && command.at.getTime() > Date.now()) {
            try {
              let permission = await Notifications.getPermissionsAsync();
              if (!permission.granted) permission = await Notifications.requestPermissionsAsync();
              if (permission.granted) {
                if (Platform.OS === "android" && Number(Platform.Version) >= 26) {
                  await Notifications.setNotificationChannelAsync("ultron-reminders", {
                    name: "Alarmes e lembretes do ULTRON",
                    importance: Notifications.AndroidImportance.HIGH,
                  });
                }
                reminder.notificationId = await Notifications.scheduleNotificationAsync({
                  content: { title: reminder.kind === "alarm" ? "Alarme do ULTRON" : "Lembrete do ULTRON", body: reminder.label || dueText(reminder) },
                  trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: command.at, ...(Platform.OS === "android" && Number(Platform.Version) >= 26 ? { channelId: "ultron-reminders" } : {}) },
                });
              }
            } catch {
              setNotice("O lembrete foi salvo, mas não consegui agendar a notificação neste aparelho.");
            }
          }
          reminders.push(reminder);
          await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
          answer = command.reply;
          if (Platform.OS === "web") setNotice("Lembrete salvo neste navegador; notificações agendadas não estão disponíveis nesta versão.");
          else if (!reminder.notificationId) setNotice("Lembrete salvo. Permita notificações para receber o aviso no horário.");
        }
      } else if (agent.id === "home") {
        answer = "Casa Inteligente ativo. Entendi: " + text + ". A execução real depende de um adaptador Matter, MQTT ou Home Assistant autorizado nas configurações; não vou alterar um dispositivo sem essa conexão.";
      } else if (agent.id === "developer") {
        answer = "Programador ativo. Posso planejar, explicar e revisar sites, aplicativos e código. Envie o erro ou descreva o que você quer construir.";
      } else if (agent.id === "creator") {
        answer = "Criador ativo. Posso estruturar imagens, documentos, jogos e projetos. Diga o formato, o estilo e o resultado que você quer.";
      } else if (agent.id === "finance") {
        answer = "Financeiro ativo. Posso organizar orçamento, comparar preços e fazer cálculos, mas não executo pagamentos nem investimentos.";
      }

      // Comandos especializados continuam locais. Para conversa, priorizar o
      // modelo já carregado; nunca baixar ou carregar pesos implicitamente.
      if (["commander", "analyst", "communicator", "reasoner"].includes(agent.id)) {
        const runtime = await localInferenceRuntime.getStatus();
        if (runtime.available) {
          try {
            answer = await localInferenceRuntime.generate(text);
            setNotice("");
          } catch {
            setNotice("IA local indisponível; usei a resposta básica.");
          }
        } else {
          const onlineConfig = getOnlineBrainConfig();
          if (onlineConfig) {
            try {
              const generated = await askOnlineBrain(agent.id === "reasoner" ? { ...onlineConfig, model: "nemotron-3-ultra" } : onlineConfig, [{ role: "user", content: text }]);
              answer = generated.text;
              setNotice("Resposta generativa · " + generated.model);
            } catch {
              setNotice("IA online indisponível; usei a resposta local.");
            }
          }
        }
      }
      setReply(answer);
      setPhase("speaking");
      const done = () => {
        if (phaseRef.current === "speaking") setPhase("idle");
      };
      if (preferences.voice) {
        Voice.speak(answer, { language: "pt-BR", onDone: done, onStopped: done, onError: done });
      } else {
        setPhase("idle");
      }
    },
    [preferences.voice, setPhase],
  );

  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript ?? "";
    if (wakeWordRef.current) {
      if (!event.isFinal) return;
      const normalized = transcript.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const match = normalized.match(/\b(ultron|otron)\b/);
      if (!match) return;
      const command = transcript.slice((match.index ?? 0) + match[0].length).replace(/^[,;:.!?-]+/, "").trim();
      if (!command) {
        setNotice("Estou ouvindo. Diga o que você precisa.");
        return;
      }
      if (command.toLowerCase() === wakeLastCommandRef.current.toLowerCase()) return;
      wakeLastCommandRef.current = command;
      setHeard(command);
      void respond(command);
      return;
    }
    heardRef.current = transcript;
    setHeard(transcript);
  });

  useSpeechRecognitionEvent("error", (event) => {
    if (phaseRef.current !== "listening") return;
    setPhase("idle");
    if (event.error === "not-allowed") {
      setNotice("Permita o microfone nas configurações do celular para falar com o ULTRON.");
    } else if (event.error === "no-speech") {
      setNotice("Não ouvi nada. Toque no botão e fale de novo.");
    } else if (event.error !== "aborted") {
      setNotice("Não consegui ouvir agora. Toque no botão e tente de novo.");
    }
  });

  useSpeechRecognitionEvent("end", () => {
    if (wakeWordRef.current) {
      setTimeout(() => {
        if (wakeWordRef.current && phaseRef.current === "idle") startWakeListening();
      }, 250);
      return;
    }
    if (phaseRef.current !== "listening") return;
    const text = heardRef.current.trim();
    if (text) {
      void respond(text);
    } else {
      setPhase("idle");
      setNotice("Não ouvi nada. Toque no botão e fale de novo.");
    }
  });

  const listen = useCallback(async () => {
    if (!Speech) return;
    const recognizer = Speech.ExpoSpeechRecognitionModule;
    try {
      const permission = await recognizer.requestPermissionsAsync();
      if (!permission.granted) {
        setNotice("Permita o microfone nas configurações do celular para falar com o ULTRON.");
        return;
      }
      heardRef.current = "";
      setHeard("");
      setReply("");
      setNotice("");
      setPhase("listening");
      recognizer.start({ lang: "pt-BR", interimResults: true, continuous: false });
    } catch {
      setPhase("idle");
      setNotice("Não consegui ligar o microfone. Toque no botão e tente de novo.");
    }
  }, [setPhase]);

  const onTalk = useCallback(async () => {
    if (preferences.haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (wakeWordRef.current && phaseRef.current === "idle") {
      setNotice("Diga ULTRON para chamar a equipe.");
      return;
    }
    if (phaseRef.current === "listening") {
      Speech?.ExpoSpeechRecognitionModule.stop();
      return;
    }
    if (phaseRef.current === "speaking" || phaseRef.current === "thinking") {
      setPhase("idle");
      Voice.stop().catch(() => {});
      return;
    }
    if (!Speech) {
      setNotice("Esta versão instalada ainda não tem o reconhecimento de voz. Instale a versão mais recente do ULTRON.");
      return;
    }
    const recognizer = Speech.ExpoSpeechRecognitionModule;
    try {
      if (!recognizer.isRecognitionAvailable()) {
        setNotice("Este aparelho não tem reconhecimento de voz disponível.");
        return;
      }
      const permission = await recognizer.getPermissionsAsync();
      if (!permission.granted && permission.canAskAgain) {
        setNotice("");
        setPrimer(true);
        return;
      }
    } catch {
      setNotice("Este aparelho não tem reconhecimento de voz disponível.");
      return;
    }
    listen();
  }, [listen, preferences.haptics, setPhase]);

  const sendText = useCallback(() => {
    const message = typedInput.trim();
    if (!message) return;
    setHeard(message);
    setReply("");
    setNotice("");
    setTypedInput("");
    respond(message);
  }, [typedInput, respond]);

  if (!authorizationLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-[30px] font-light tracking-[5px] text-primary">ULTRON</Text>
        <Text className="mt-4 text-center text-[16px] text-muted-foreground">Verificando sua autorização…</Text>
      </View>
    );
  }

  if (!authorized) {
    return (
      <View className="flex-1 justify-center bg-background px-6 py-10">
        <Text className="text-center text-[32px] font-light tracking-[5px] text-primary">ULTRON</Text>
        <Text className="mt-6 text-[22px] font-semibold text-foreground">Entrar no ULTRON</Text>
        <Text className="mt-3 text-[16px] leading-[24px] text-muted-foreground">
          Crie seu perfil local para usar o ULTRON. Não precisa de token, servidor ou conta na nuvem.
        </Text>
        <TextInput
          value={profileName}
          onChangeText={setProfileName}
          placeholder="Seu nome"
          placeholderTextColor="#82909B"
          autoCapitalize="words"
          className="mt-5 rounded-xl border border-border bg-card px-4 py-4 text-[16px] text-foreground"
        />
        <View className="mt-5 rounded-2xl border border-border bg-card p-4">
          <Text className="text-[15px] leading-[23px] text-foreground">
            Ao continuar, você permite que suas mensagens e transcrições sejam processadas pelos recursos que solicitar, incluindo IA local ou o provedor online que você configurar. Recursos como pesquisa, lembretes e memória só serão usados quando acionados. O microfone será solicitado separadamente pelo Android.
          </Text>
          <Text className="mt-3 text-[13px] leading-[20px] text-muted-foreground">
            Esta confirmação é uma autorização local neste aparelho; não é verificação de identidade, reconhecimento de voz nem controle de acesso por conta.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          className="mt-6 min-h-[54px] items-center justify-center rounded-xl bg-primary active:opacity-80"
          onPress={() => {
            const name = profileName.trim() || "Usuário local";
            setProfileName(name);
            authorizedRef.current = true;
            setAuthorized(true);
            Promise.all([
              AsyncStorage.setItem(PROFILE_KEY, name),
              AsyncStorage.setItem(AUTHORIZATION_KEY, "accepted-v1"),
            ]).catch(() => {
              authorizedRef.current = false;
              setAuthorized(false);
              setNotice("Não consegui salvar o perfil local. Tente novamente.");
            });
          }}
        >
          <Text className="text-[17px] font-bold text-primary-foreground">Entrar e continuar</Text>
        </Pressable>
      </View>
    );
  }

  const busy = phase !== "idle";
  const buttonLabel = phase === "listening" ? "Concluir" : busy ? "Parar" : "Falar com ULTRON";

  return (
    <View className="flex-1 overflow-hidden bg-background">
      <StarField />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          paddingTop: insets.top + 20,
          paddingBottom: 32,
          paddingLeft: insets.left + 20,
          paddingRight: insets.right + 20,
        }}
      >
        <Pressable onPress={() => router.push("/notes")} accessibilityRole="button" className="mb-3 self-end rounded-full border border-primary/50 px-4 py-2 active:opacity-60"><Text className="text-[13px] font-semibold text-primary">▤ Notas e tarefas</Text></Pressable>
        <Pressable onPress={() => router.push("/settings")} accessibilityRole="button" className="mb-4 self-end rounded-full border border-primary px-4 py-2 active:opacity-60"><Text className="text-[13px] font-semibold text-primary">⚙ Configurações</Text></Pressable>
        <BlurView intensity={28} tint="dark" className="mb-5 w-full overflow-hidden rounded-2xl border border-primary/30 bg-card/80 px-4 py-3">
          <View className="items-center">
            <Text className="text-[30px] font-light tracking-[2px] text-foreground">{clock.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</Text>
            <Text className="mt-1 text-[13px] capitalize text-muted-foreground">{clock.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</Text>
          </View>
          <View className="mt-3 border-t border-border pt-3">
            {weather ? (
              <View className="items-center">
                <Text className="text-[15px] font-semibold text-foreground">{weather.city} · {weather.description}</Text>
                <Text className="mt-1 text-[25px] font-light text-primary">{Math.round(weather.temperature)}°C</Text>
                <Text className="text-[12px] text-muted-foreground">Sensação {Math.round(weather.apparentTemperature)}°C · Umidade {weather.humidity}% · Vento {Math.round(weather.windSpeed)} km/h</Text>
              </View>
            ) : <Text className="text-center text-[13px] text-muted-foreground">☁ {weatherMessage}</Text>}
          </View>
        </BlurView>

        <View className="mt-group items-center">
          <Avatar3D phase={phase} />
          <Text
            accessibilityRole="header"
            className="text-foreground"
            style={{ fontSize: 34, lineHeight: 42, fontWeight: "300", letterSpacing: 14, paddingLeft: 14 }}
          >
            ULTRON
          </Text>
          <Text className="mt-stack text-[15px] font-semibold text-primary" accessibilityLiveRegion="polite">
            {STATUS[phase]}
          </Text>
        </View>

        <View className="mt-group w-full" style={{ maxWidth: 520 }}>
          {primer ? (
            <View className="rounded-card bg-card p-inset">
              <Text className="text-[17px] font-semibold text-foreground">O ULTRON precisa ouvir você</Text>
              <Text className="mt-stack text-[15px] leading-[22px] text-muted-foreground">
                O microfone é usado só enquanto você fala, para transformar sua voz em texto e responder.
              </Text>
              <Pressable
                accessibilityRole="button"
                className="mt-inset min-h-[48px] items-center justify-center rounded-control bg-secondary active:opacity-70"
                onPress={() => {
                  setPrimer(false);
                  listen();
                }}
              >
                <Text className="text-[17px] font-semibold text-foreground">Continuar</Text>
              </Pressable>
            </View>
          ) : notice ? (
            <Text className="text-center text-[17px] leading-[24px] text-foreground">{notice}</Text>
          ) : heard || reply ? (
            <View>
              {heard ? (
                <View>
                  <Text className="text-[13px] text-muted-foreground">Você disse</Text>
                  <Text className="mt-inline text-[17px] leading-[24px] text-muted-foreground">{heard}</Text>
                </View>
              ) : null}
              {reply ? (
                <View className="mt-inset">
                  <Text className="text-[13px] text-primary">ULTRON · Agente: {activeAgent || "Comunicador"}</Text>
                  <Text className="mt-inline text-[22px] leading-[30px] text-foreground" accessibilityLiveRegion="polite">
                    {reply}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text className="text-center text-[17px] leading-[24px] text-muted-foreground">
              Toque no botão e fale em português. Experimente: quanto é 12 vezes 8? Ou peça uma piada.
            </Text>
          )}
        </View>
        <View className="mt-5 w-full" style={{ maxWidth: 520 }}>
          <Text className="mb-2 text-[13px] font-semibold text-muted-foreground">OU ESCREVA SUA MENSAGEM</Text>
          <TextInput
            value={typedInput}
            onChangeText={setTypedInput}
            placeholder="Digite para conversar com o ULTRON..."
            placeholderTextColor="#8A94A3"
            returnKeyType="send"
            onSubmitEditing={sendText}
            accessibilityLabel="Mensagem para o ULTRON"
            className="min-h-[50px] rounded-xl border border-border bg-card px-4 py-3 text-[16px] text-foreground"
          />
          <Pressable onPress={sendText} accessibilityRole="button" disabled={!typedInput.trim()} className="mt-2 min-h-[46px] items-center justify-center rounded-xl border border-primary/60 active:opacity-70">
            <Text className="font-semibold text-primary">Enviar mensagem</Text>
          </Pressable>
        </View>
      </ScrollView>

      <View
        className="bg-background"
        style={{
          paddingTop: 12,
          paddingBottom: insets.bottom + 16,
          paddingLeft: insets.left + 20,
          paddingRight: insets.right + 20,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={buttonLabel}
          onPress={onTalk}
          className={
            busy
              ? "min-h-[64px] items-center justify-center rounded-hero border border-primary bg-secondary active:opacity-70"
              : "min-h-[64px] items-center justify-center rounded-hero bg-primary active:opacity-80"
          }
        >
          <Text className={busy ? "text-[20px] font-bold text-foreground" : "text-[20px] font-bold text-primary-foreground"}>
            {buttonLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
