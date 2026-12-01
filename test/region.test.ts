import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RegionHistogram, detectPair, parseHistogram } from "../src/lib/region";

// Histograms made by the Swift code in swift/contrast-picker/Sources/RegionAnalysis.swift:
// two rendered text images, and a real capture of the macOS menu bar.
const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");

describe("region check", () => {
  it("finds gray text on white and light text on dark", () => {
    const [grayOnWhite, lightOnDark] = JSON.parse(fixture("region-synthetic.json")) as RegionHistogram[];
    expect(detectPair(grayOnWhite)).toMatchObject({ foreground: "#767676", background: "#ffffff" });
    expect(detectPair(lightOnDark)).toMatchObject({ foreground: "#a2d26b", background: "#1e1e1e" });
  });

  it("finds the white menu bar text on a real capture", () => {
    const pair = detectPair(parseHistogram(fixture("region-menubar.json"))!);
    expect(pair?.foreground).toBe("#ffffff");
    expect(pair?.background).toMatch(/^#3/);
  });

  it("returns nothing for a box with one color", () => {
    expect(detectPair({ width: 1, height: 1, total: 100, buckets: [{ hex: "#ffffff", count: 100 }] })).toBeUndefined();
    expect(parseHistogram("not json")).toBeUndefined();
  });

  it("does not pick a few stray pixels", () => {
    const histogram: RegionHistogram = {
      width: 100,
      height: 100,
      total: 10000,
      buckets: [
        { hex: "#ffffff", count: 9000 },
        { hex: "#595959", count: 900 },
        { hex: "#000000", count: 4 },
      ],
    };
    expect(detectPair(histogram)?.foreground).toBe("#595959");
  });
});
