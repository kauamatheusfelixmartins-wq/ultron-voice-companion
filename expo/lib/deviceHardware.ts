import { requireNativeModule } from "expo-modules-core";
import { Platform } from "react-native";
import type { DeviceHardwareFacts } from "./localInference";

type NativeHardwareFacts = {
  androidApi: number;
  abi: string | null;
  totalMemoryMb: number;
  availableMemoryMb: number;
  freeStorageMb: number;
  manufacturer: string;
  model: string;
};

type UltronDeviceInfoNative = {
  getHardwareFacts(): Promise<NativeHardwareFacts>;
};

let nativeModule: UltronDeviceInfoNative | null | undefined;

function getNativeModule(): UltronDeviceInfoNative | null {
  if (nativeModule !== undefined) return nativeModule;
  try {
    nativeModule = requireNativeModule<UltronDeviceInfoNative>("UltronDeviceInfo");
  } catch {
    nativeModule = null;
  }
  return nativeModule;
}

export async function getDeviceHardwareFacts(): Promise<DeviceHardwareFacts> {
  if (Platform.OS !== "android") {
    return {
      platform: Platform.OS === "ios" ? "ios" : Platform.OS === "web" ? "web" : "unknown",
      androidApi: null,
      abi: null,
      totalMemoryMb: null,
      availableMemoryMb: null,
      freeStorageMb: null,
    };
  }

  const module = getNativeModule();
  if (!module) {
    return {
      platform: "android",
      androidApi: typeof Platform.Version === "number" ? Platform.Version : null,
      abi: null,
      totalMemoryMb: null,
      availableMemoryMb: null,
      freeStorageMb: null,
    };
  }

  try {
    const facts = await module.getHardwareFacts();
    return {
      platform: "android",
      androidApi: facts.androidApi,
      abi: facts.abi,
      totalMemoryMb: facts.totalMemoryMb,
      availableMemoryMb: facts.availableMemoryMb,
      freeStorageMb: facts.freeStorageMb,
    };
  } catch {
    return {
      platform: "android",
      androidApi: typeof Platform.Version === "number" ? Platform.Version : null,
      abi: null,
      totalMemoryMb: null,
      availableMemoryMb: null,
      freeStorageMb: null,
    };
  }
}
