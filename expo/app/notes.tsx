import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Entry = { id: string; kind: "note" | "task"; title: string; done: boolean; createdAt: number };
const STORAGE_KEY = "ultron.notes-and-tasks.v1";

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"note" | "task">("note");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        try {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) setEntries(parsed.filter((item): item is Entry =>
            !!item && typeof item.id === "string" &&
            (item.kind === "note" || item.kind === "task") &&
            typeof item.title === "string" && typeof item.done === "boolean" &&
            typeof item.createdAt === "number"
          ));
        } catch {
          // Keep an empty list if stored data is invalid.
        }
      })
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  const persist = (next: Entry[]) => {
    setEntries(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() =>
      Alert.alert("Não foi possível salvar", "Confira o espaço disponível no aparelho e tente novamente.")
    );
  };

  const add = () => {
    const clean = title.trim();
    if (!clean) {
      Alert.alert("Escreva algo primeiro", "Digite o texto da nota ou da tarefa.");
      return;
    }
    const next: Entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, kind, title: clean, done: false, createdAt: Date.now() };
    persist([next, ...entries]);
    setTitle("");
  };

  const remove = (id: string) => {
    Alert.alert("Apagar item?", "Essa ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Apagar", style: "destructive", onPress: () => persist(entries.filter((entry) => entry.id !== id)) },
    ]);
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 36 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" className="mb-6 self-start rounded-full bg-secondary px-4 py-2">
          <Text className="text-[14px] font-semibold text-foreground">‹ Voltar</Text>
        </Pressable>
        <Text className="text-[12px] font-semibold tracking-[3px] text-primary">ULTRON PRO</Text>
        <Text accessibilityRole="header" className="mt-2 text-[32px] font-light text-foreground">Notas e tarefas</Text>
        <Text className="mt-2 text-[15px] leading-6 text-muted-foreground">Seus itens ficam salvos somente neste aparelho.</Text>

        <View className="mt-7 rounded-2xl border border-border bg-card p-4">
          <View className="mb-4 flex-row gap-2">
            <Pressable onPress={() => setKind("note")} accessibilityRole="button" accessibilityState={{ selected: kind === "note" }} className={kind === "note" ? "rounded-full bg-primary px-4 py-2" : "rounded-full bg-secondary px-4 py-2"}>
              <Text className={kind === "note" ? "font-semibold text-primary-foreground" : "font-semibold text-foreground"}>Nota</Text>
            </Pressable>
            <Pressable onPress={() => setKind("task")} accessibilityRole="button" accessibilityState={{ selected: kind === "task" }} className={kind === "task" ? "rounded-full bg-primary px-4 py-2" : "rounded-full bg-secondary px-4 py-2"}>
              <Text className={kind === "task" ? "font-semibold text-primary-foreground" : "font-semibold text-foreground"}>Tarefa</Text>
            </Pressable>
          </View>
          <TextInput value={title} onChangeText={setTitle} placeholder={kind === "note" ? "Escreva sua nota..." : "O que precisa fazer?"} placeholderTextColor="#8A94A3" multiline className="min-h-[92px] rounded-xl border border-border bg-background px-3 py-3 text-[16px] text-foreground" />
          <Pressable onPress={add} accessibilityRole="button" className="mt-3 min-h-[48px] items-center justify-center rounded-xl bg-primary active:opacity-70">
            <Text className="font-bold text-primary-foreground">Salvar {kind === "note" ? "nota" : "tarefa"}</Text>
          </Pressable>
        </View>

        <View className="mb-3 mt-8 flex-row items-center justify-between">
          <Text className="text-[18px] font-semibold text-foreground">Seus itens</Text>
          <Text className="text-[13px] text-muted-foreground">{entries.length}</Text>
        </View>
        {!loaded ? <Text className="py-6 text-center text-muted-foreground">Carregando…</Text> : entries.length === 0 ? (
          <Text className="rounded-xl border border-border px-4 py-8 text-center text-muted-foreground">Ainda não há notas ou tarefas. Adicione a primeira acima.</Text>
        ) : entries.map((entry) => (
          <View key={entry.id} className="mb-3 rounded-xl border border-border bg-card p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-[11px] font-bold uppercase tracking-[2px] text-primary">{entry.kind === "note" ? "Nota" : "Tarefa"}</Text>
              <Text className="text-[11px] text-muted-foreground">{new Date(entry.createdAt).toLocaleDateString("pt-BR")}</Text>
            </View>
            <Text className={entry.done ? "mt-2 text-[16px] leading-6 text-muted-foreground line-through" : "mt-2 text-[16px] leading-6 text-foreground"}>{entry.title}</Text>
            <View className="mt-3 flex-row gap-4">
              {entry.kind === "task" ? <Pressable onPress={() => persist(entries.map((item) => item.id === entry.id ? { ...item, done: !item.done } : item))} accessibilityRole="button">
                <Text className="text-[13px] font-semibold text-primary">{entry.done ? "Reabrir tarefa" : "Marcar concluída"}</Text>
              </Pressable> : null}
              <Pressable onPress={() => remove(entry.id)} accessibilityRole="button"><Text className="text-[13px] font-semibold text-destructive">Apagar</Text></Pressable>
            </View>
          </View>
        ))}
        <Text className="mt-5 text-center text-[12px] leading-5 text-muted-foreground">Os dados não são enviados para a internet nem sincronizados com outros aparelhos nesta versão.</Text>
      </ScrollView>
    </View>
  );
}
