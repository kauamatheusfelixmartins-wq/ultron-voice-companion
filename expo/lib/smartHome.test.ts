import { expect, test } from "bun:test";
import { createUnavailableSmartHomeAdapter, validateSmartHomeCommand, type SmartHomeDevice } from "./smartHome";

const lamp: SmartHomeDevice = {
  id: "lamp-1",
  name: "Lâmpada da sala",
  protocol: "matter",
  capabilities: ["power"],
  authorized: true,
};

const lock: SmartHomeDevice = {
  id: "lock-1",
  name: "Fechadura da porta",
  protocol: "matter",
  capabilities: ["lock", "unlock"],
  authorized: true,
};

test("requires confirmation for sensitive actions even when caller labels them normal", () => {
  expect(validateSmartHomeCommand(lock, {
    deviceId: "lock-1", capability: "unlock", value: true, risk: "normal", confirmedByUser: false,
  })).toContain("confirmação explícita");
  expect(validateSmartHomeCommand(lock, {
    deviceId: "lock-1", capability: "unlock", value: true, risk: "normal", confirmedByUser: true,
  })).toBeNull();
});

test("requires confirmation for generic open/close capabilities on an unknown device", () => {
  const unknownDoor: SmartHomeDevice = {
    id: "device-2", name: "Dispositivo 2", protocol: "mqtt",
    capabilities: ["open"], authorized: true,
  };
  expect(validateSmartHomeCommand(unknownDoor, {
    deviceId: "device-2", capability: "open", value: true, risk: "normal", confirmedByUser: false,
  })).toContain("confirmação explícita");
});

test("allows a normal authorized lamp command without sensitive confirmation", () => {
  expect(validateSmartHomeCommand(lamp, {
    deviceId: "lamp-1", capability: "power", value: false, risk: "normal", confirmedByUser: false,
  })).toBeNull();
});

test("blocks devices without explicit authorization and unknown capabilities", () => {
  expect(validateSmartHomeCommand({ ...lamp, authorized: false }, {
    deviceId: "lamp-1", capability: "power", value: false, risk: "normal", confirmedByUser: false,
  })).toContain("não foi autorizado");
  expect(validateSmartHomeCommand(lamp, {
    deviceId: "lamp-1", capability: "unlock", value: true, risk: "normal", confirmedByUser: false,
  })).toContain("não anuncia");
});

test("reports Matter as unavailable instead of pretending to discover devices", async () => {
  const adapter = createUnavailableSmartHomeAdapter("matter");
  expect((await adapter.getStatus()).available).toBe(false);
  await expect(adapter.discover()).rejects.toThrow("ainda não integrado");
});
