import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as Voice from "expo-speech";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { answerLocally } from "@/lib/brain";
import { Speech, useSpeechRecognitionEvent } from "@/lib/speech";
import { useThemeColors } from "@/lib/theme";

type Phase = "idle" | "listening" | "thinking" | "speaking";

const KEEP_AWAKE_TAG = "ultron";
const ORB = 280;

const STATUS: Record<Phase, string> = {
  idle: "Pronto para ouvir",
  listening: "Ouvindo…",
  thinking: "Pensando…",
  speaking: "Falando…",
};

// One breath of the core, in ms: slow at rest, quick while it listens.
const BREATH: Record<Phase, number> = { idle: 2600, listening: 750, thinking: 1300, speaking: 1000 };

function Core({ phase }: { phase: Phase }) {
  const colors = useThemeColors();
  const breath = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(breath);
    breath.value = 0;
    breath.value = withRepeat(
      withTiming(1, { duration: BREATH[phase], easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    return () => cancelAnimation(breath);
  }, [phase, breath]);

  const halo = useAnimatedStyle(() => ({
    opacity: 0.55 + 0.45 * breath.value,
    transform: [{ scale: 0.92 + 0.16 * breath.value }],
  }));
  const core = useAnimatedStyle(() => ({
    transform: [{ scale: 0.97 + 0.06 * breath.value }],
  }));

  return (
    <View
      style={{ width: ORB, height: ORB }}
      className="items-center justify-center"
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Núcleo do Ultron. ${STATUS[phase]}`}
    >
      <Animated.View style={[{ position: "absolute", width: ORB, height: ORB }, halo]}>
        <Svg width={ORB} height={ORB} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0.3" stopColor={colors.primary} stopOpacity={0.55} />
              <Stop offset="0.62" stopColor={colors.primary} stopOpacity={0.16} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#halo)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ width: ORB, height: ORB }, core]}>
        <Svg width={ORB} height={ORB} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="core" cx="50%" cy="46%" r="50%">
              <Stop offset="0" stopColor={colors.foreground} stopOpacity={1} />
              <Stop offset="0.28" stopColor={colors.primary} stopOpacity={1} />
              <Stop offset="0.8" stopColor={colors.primary} stopOpacity={0.35} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0.12} />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="33" fill="none" stroke={colors.primary} strokeOpacity={0.28} strokeWidth={0.4} />
          <Circle
            cx="50"
            cy="50"
            r="28"
            fill="none"
            stroke={colors.primary}
            strokeOpacity={0.6}
            strokeWidth={0.7}
            strokeDasharray="14 5"
          />
          <Circle cx="50" cy="50" r="22" fill="url(#core)" />
          <Circle cx="50" cy="50" r="22" fill="none" stroke={colors.foreground} strokeOpacity={0.5} strokeWidth={0.5} />
        </Svg>
      </Animated.View>
    </View>
  );
}

export default function UltronScreen() {
  const insets = useSafeAreaInsets();
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const [primer, setPrimer] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const heardRef = useRef("");

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  // The screen stays on for as long as ULTRON is open, on the charger or not.
  useEffect(() => {
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
      Voice.stop().catch(() => {});
    };
  }, []);

  const respond = useCallback(
    (text: string) => {
      setPhase("thinking");
      const answer = answerLocally(text);
      setReply(answer);
      setPhase("speaking");
      const done = () => {
        if (phaseRef.current === "speaking") setPhase("idle");
      };
      Voice.speak(answer, { language: "pt-BR", onDone: done, onStopped: done, onError: done });
    },
    [setPhase],
  );

  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript ?? "";
    heardRef.current = transcript;
    setHeard(transcript);
  });

  useSpeechRecognitionEvent("error", (event) => {
    if (phaseRef.current !== "listening") return;
    setPhase("idle");
    if (event.error === "not-allowed") {
      setNotice("Permita o microfone nas configurações do celular para falar com o Ultron.");
    } else if (event.error === "no-speech") {
      setNotice("Não ouvi nada. Toque no botão e fale de novo.");
    } else if (event.error !== "aborted") {
      setNotice("Não consegui ouvir agora. Toque no botão e tente de novo.");
    }
  });

  useSpeechRecognitionEvent("end", () => {
    if (phaseRef.current !== "listening") return;
    const text = heardRef.current.trim();
    if (text) {
      respond(text);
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
        setNotice("Permita o microfone nas configurações do celular para falar com o Ultron.");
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
  }, [listen, setPhase]);

  const busy = phase !== "idle";
  const buttonLabel = phase === "listening" ? "Concluir" : busy ? "Parar" : "Falar com Ultron";

  return (
    <View className="flex-1 bg-background">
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
        <Pressable onPress={() => router.push("/settings")} accessibilityRole="button" className="mb-4 self-end rounded-full border border-primary px-4 py-2 active:opacity-60"><Text className="text-[13px] font-semibold text-primary">⚙ Configurações</Text></Pressable>
        <Text className="text-[13px] text-muted-foreground">Tela sempre ligada enquanto o ULTRON está aberto</Text>

        <View className="mt-group items-center">
          <Core phase={phase} />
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
              <Text className="text-[17px] font-semibold text-foreground">O Ultron precisa ouvir você</Text>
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
                  <Text className="text-[13px] text-primary">Ultron</Text>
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
