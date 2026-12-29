export type SmartHomeProtocol = "matter" | "mqtt" | "home-assistant" | "wifi" | "bluetooth-le";
export type SmartHomeActionRisk = "normal" | "sensitive";

export type SmartHomeDevice = {
  id: string;
  name: string;
  manufacturer?: string;
  protocol: SmartHomeProtocol;
  capabilities: string[];
  authorized: boolean;
  lastSeenAt?: number;
};

export type SmartHomeCommand = {
  deviceId: string;
  capability: string;
  value: string | number | boolean;
  risk: SmartHomeActionRisk;
  confirmedByUser: boolean;
};

export type SmartHomeAdapterStatus = {
  available: boolean;
  protocol: SmartHomeProtocol;
  reason: string;
};

export interface SmartHomeAdapter {
  getStatus(): Promise<SmartHomeAdapterStatus>;
  discover(): Promise<SmartHomeDevice[]>;
  pair(deviceId: string): Promise<SmartHomeDevice>;
  execute(command: SmartHomeCommand): Promise<void>;
}

function normalizeSecurityText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Derive risk from the device and requested capability; never trust caller-supplied risk. */
export function isSensitiveSmartHomeAction(device: SmartHomeDevice, capability: string): boolean {
  const context = normalizeSecurityText([device.name, ...device.capabilities, capability].join(" "));
  return /\b(lock|unlock|open|close|arm|disarm|trigger|door|gate|garage|alarm|security|fechadura|tranca|destrancar|abrir|fechar|armar|desarmar|acionar|portao|garagem|alarme|seguranca)\b/.test(context);
}

export function validateSmartHomeCommand(
  device: SmartHomeDevice | undefined,
  command: SmartHomeCommand,
): string | null {
  if (!device) return "Dispositivo não cadastrado.";
  if (!device.authorized) return "Dispositivo ainda não foi autorizado pelo usuário.";
  if (device.id !== command.deviceId) return "O comando não corresponde ao dispositivo selecionado.";
  if (!device.capabilities.includes(command.capability)) return "Este dispositivo não anuncia essa capacidade.";
  if (isSensitiveSmartHomeAction(device, command.capability) && !command.confirmedByUser) {
    return "Esta ação exige confirmação explícita do usuário.";
  }
  return null;
}

export function createUnavailableSmartHomeAdapter(protocol: SmartHomeProtocol): SmartHomeAdapter {
  const reason = `Adaptador ${protocol} ainda não integrado nesta versão.`;
  return {
    async getStatus() {
      return { available: false, protocol, reason };
    },
    async discover() {
      throw new Error(reason);
    },
    async pair() {
      throw new Error(reason);
    },
    async execute() {
      throw new Error(reason);
    },
  };
}
