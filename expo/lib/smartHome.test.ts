import { expect, test } from "bun:test";
import { createUnavailableSmartHomeAdapter, validateSmartHomeCommand, type SmartHomeDevice } from "./smartHome";

const device: SmartHomeDevice = {
  id: "lamp-1",
  name: "Lâmpada da sala",
  protocol: "matter",
  capabilities: ["power"],
  authorized: true,
};

test("blocks sensitive actions until the user confirms", () => {
  expect(validateSmartHomeCommand(device, {
    deviceId: "lamp-1", capability: "power", value: false, risk: "sensitive", confirmedByUser: false,
  })).toContain("confirmação explícita");
});

test("blocks devices without explicit authorization and unknown capabilities", () => {
  expect(validateSmartHomeCommand({ ...device, authorized: false }, {
    deviceId: "lamp-1", capability: "power", value: false, risk: "normal", confirmedByUser: false,
  })).toContain("não foi autorizado");
  expect(validateSmartHomeCommand(device, {
    deviceId: "lamp-1", capability: "unlock", value: true, risk: "normal", confirmedByUser: false,
  })).toContain("não anuncia");
});

test("reports Matter as unavailable instead of pretending to discover devices", async () => {
  const adapter = createUnavailableSmartHomeAdapter("matter");
  expect((await adapter.getStatus()).available).toBe(false);
  await expect(adapter.discover()).rejects.toThrow("ainda não integrado");
});
