import { describe, expect, it } from "vitest";
import { buildMatrix, levelCounts, pairLevel, rankedPairs, solidColor, uniqueColors } from "../src/lib/matrix";
import { colorsFromText } from "../src/lib/palette-text";

describe("palette matrix", () => {
  it("rates pair levels", () => {
    expect(pairLevel(21)).toBe("aaa");
    expect(pairLevel(4.54)).toBe("aa");
    expect(pairLevel(4.49)).toBe("aaLarge");
    expect(pairLevel(2.9)).toBe("fail");
  });

  it("builds every ordered pair, without the diagonal", () => {
    const colors = ["#000", "#fff", "#767676"].map((value) => solidColor(value)!);
    const cells = buildMatrix(colors);
    expect(cells[0][0]).toBeUndefined();
    expect(cells[0][1]?.level).toBe("aaa");
    expect(cells[2][1]?.level).toBe("aa");
    expect(cells[1][2]?.ratio).toBeCloseTo(cells[2][1]!.ratio, 10);
    expect(cells[1][2]?.lc).not.toBeCloseTo(cells[2][1]!.lc, 1);
    const counts = levelCounts(cells);
    expect(counts.aaa + counts.aa + counts.aaLarge + counts.fail).toBe(6);
    expect(rankedPairs(cells)[0].ratio).toBeCloseTo(21, 5);
  });

  it("removes duplicates and invalid colors", () => {
    expect(uniqueColors(["#fff", "white", "nope", "#000", "#000000", "text-slate-500"])).toEqual([
      "#fff",
      "#000",
      "text-slate-500",
    ]);
    expect(
      uniqueColors(Array.from({ length: 20 }, (_, i) => `#${(i * 11).toString(16).padStart(2, "0")}0000`)),
    ).toHaveLength(10);
  });

  it("reads colors from typed text", () => {
    expect(colorsFromText("#0f172a\n#f8fafc, #38bdf8\ntext-rose-500")).toEqual([
      "#0f172a",
      "#f8fafc",
      "#38bdf8",
      "text-rose-500",
    ]);
    expect(colorsFromText("color: #111; background: #eee;")).toEqual(["#111", "#eee"]);
  });
});

describe("palette text", () => {
  it("keeps commas inside color functions", () => {
    expect(colorsFromText("rgb(255, 128, 0), #ffffff")).toEqual(["rgb(255, 128, 0)", "#ffffff"]);
    expect(colorsFromText("hsl(10 50% 50%) white oklch(0.6 0.1 200 / 50%)")).toEqual([
      "hsl(10 50% 50%)",
      "white",
      "oklch(0.6 0.1 200 / 50%)",
    ]);
  });

  it("reads color names and hex without # in a list", () => {
    expect(colorsFromText("red; white")).toEqual(["red", "white"]);
    expect(colorsFromText("2563eb ffffff")).toEqual(["2563eb", "ffffff"]);
  });
});
