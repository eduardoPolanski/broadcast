import { describe, expect, it } from "vitest";
import { formatBrazilPhone, isValidBrazilPhone, normalizeBrazilPhone } from "./phone";

describe("phone utils", () => {
  it("normaliza para apenas digitos e limita a 11 caracteres", () => {
    expect(normalizeBrazilPhone("(11) 98765-4321 abc")).toBe("11987654321");
    expect(normalizeBrazilPhone("1198765432100")).toBe("11987654321");
  });

  it("formata numeros com 10 digitos", () => {
    expect(formatBrazilPhone("1132654321")).toBe("(11) 3265-4321");
  });

  it("formata numeros com 11 digitos", () => {
    expect(formatBrazilPhone("11987654321")).toBe("(11) 98765-4321");
  });

  it("reconhece telefones brasileiros validos", () => {
    expect(isValidBrazilPhone("1132654321")).toBe(true);
    expect(isValidBrazilPhone("(11) 98765-4321")).toBe(true);
  });

  it("rejeita telefones com poucos digitos", () => {
    expect(isValidBrazilPhone("123456789")).toBe(false);
    expect(isValidBrazilPhone("")).toBe(false);
  });
});
