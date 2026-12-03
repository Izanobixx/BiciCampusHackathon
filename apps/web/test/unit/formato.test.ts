import { describe, expect, it } from "vitest";
import { cuentaAtras, cronometro } from "../../src/formato";

const t = (h: string) => Date.parse(`2026-12-01T${h}+01:00`);

describe("formato", () => {
  it("cuentaAtras", () => {
    expect(cuentaAtras("2026-12-01T09:20:00+01:00", t("09:10:00"))).toBe("10:00");
    expect(cuentaAtras("2026-12-01T09:20:00+01:00", t("09:19:59"))).toBe("00:01");
    expect(cuentaAtras("2026-12-01T09:20:00+01:00", t("09:21:00"))).toBe("00:00");
  });
  it("cronometro", () => {
    expect(cronometro("2026-12-01T09:10:00+01:00", t("09:10:00"))).toBe("00:00:00");
    expect(cronometro("2026-12-01T09:10:00+01:00", t("13:10:01"))).toBe("04:00:01");
  });
});
