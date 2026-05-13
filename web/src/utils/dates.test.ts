import { describe, expect, it } from "vitest";
import { fromDatetimeLocalValue, toLocalInputValue } from "./dates";

describe("date utils", () => {
  it("transforma data em valor compativel com input datetime-local", () => {
    const date = new Date(2026, 4, 13, 9, 5);

    expect(toLocalInputValue(date)).toBe("2026-05-13T09:05");
  });

  it("cria uma data a partir do valor do input local", () => {
    const date = fromDatetimeLocalValue("2026-05-13T09:05");

    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(4);
    expect(date.getDate()).toBe(13);
    expect(date.getHours()).toBe(9);
    expect(date.getMinutes()).toBe(5);
  });
});
