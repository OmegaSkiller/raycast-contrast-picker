import { describe, expect, it } from "vitest";
import { parseColor, toHex } from "../src/lib/color";
import { relativeLuminance } from "../src/lib/contrast";
import { VISIONS, colorDistance, distinctness, simulate } from "../src/lib/cvd";

const c = (value: string) => parseColor(value)!;

describe("color blindness simulation", () => {
  it("keeps black, white and grays", () => {
    for (const { vision } of VISIONS) {
      expect(toHex(simulate(c("#000000"), vision))).toBe("#000000");
      expect(toHex(simulate(c("#ffffff"), vision))).toBe("#ffffff");
      expect(toHex(simulate(c("#808080"), vision))).toBe("#808080");
    }
  });

  it("does not change normal vision", () => {
    expect(toHex(simulate(c("#e11d48"), "normal"))).toBe("#e11d48");
  });

  it("makes pure red darker for protanopia", () => {
    expect(relativeLuminance(simulate(c("#ff0000"), "protanopia"))).toBeLessThan(relativeLuminance(c("#ff0000")));
  });

  it("keeps luminance for achromatopsia", () => {
    const red = c("#ff0000");
    const gray = simulate(red, "achromatopsia");
    expect(gray.r).toBe(gray.g);
    expect(gray.g).toBe(gray.b);
    expect(relativeLuminance(gray)).toBeCloseTo(relativeLuminance(red), 2);
  });

  it("makes red and green hard to tell apart for deuteranopia", () => {
    const red = c("#d32f2f");
    const green = c("#388e3c");
    expect(distinctness(colorDistance(red, green))).toBe("distinct");
    const seen = distinctness(colorDistance(simulate(red, "deuteranopia"), simulate(green, "deuteranopia")));
    expect(seen).not.toBe("distinct");
  });
});
