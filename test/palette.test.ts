import { describe, expect, it } from "vitest";
import { parseColor, toHex, toOklch } from "../src/lib/color";
import { formatPalette, generatePalette, innerPairs, paletteName, textSteps } from "../src/lib/palette";

const c = (value: string) => parseColor(value)!;

describe("palette generator", () => {
  it("keeps the input color as one step", () => {
    const swatches = generatePalette(c("#2563eb"));
    expect(swatches).toHaveLength(11);
    const base = swatches.filter((s) => s.base);
    expect(base).toHaveLength(1);
    expect(toHex(base[0].rgb)).toBe("#2563eb");
  });

  it("goes from light to dark and keeps the hue", () => {
    const swatches = generatePalette(c("#e11d48"));
    const lightness = swatches.map((s) => toOklch(s.rgb).l);
    for (let i = 1; i < lightness.length; i++) expect(lightness[i]).toBeLessThan(lightness[i - 1]);
    const hue = toOklch(c("#e11d48")).h;
    for (const s of swatches.slice(1, -1)) expect(Math.abs(toOklch(s.rgb).h - hue)).toBeLessThan(8);
  });

  it("works for grays", () => {
    const swatches = generatePalette(c("#777777"));
    for (const s of swatches) expect(toOklch(s.rgb).c).toBeLessThan(0.01);
  });

  it("finds text steps and pairs that pass AA", () => {
    const swatches = generatePalette(c("#2563eb"));
    const steps = textSteps(swatches);
    expect(steps.onWhite).toBeDefined();
    expect(steps.onBlack).toBeDefined();
    expect(steps.onWhite!).toBeGreaterThanOrEqual(500);
    for (const pair of innerPairs(swatches)) expect(pair.ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("formats the palette", () => {
    const swatches = generatePalette(c("#2563eb"));
    expect(formatPalette(swatches, "brand", "theme")).toMatch(/^@theme \{\n {2}--color-brand-50: oklch\(/);
    expect(formatPalette(swatches, "brand", "css")).toContain("--brand-600: #");
    expect(JSON.parse(formatPalette(swatches, "brand", "json")).brand["500"]).toMatch(/^#[0-9a-f]{6}$/);
    expect(formatPalette(swatches, "my-blue", "tailwind3")).toMatch(/^"my-blue": \{/);
    expect(paletteName(" My Blue! ")).toBe("my-blue");
    expect(paletteName("")).toBe("brand");
  });
});
