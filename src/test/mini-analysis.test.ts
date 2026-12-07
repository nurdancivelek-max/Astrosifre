import { describe, expect, it, vi, afterEach } from "vitest";
import { miniAnalysis } from "@/lib/mini-analysis";
import * as astro from "@/lib/astro";

const place = { name: "İstanbul", latitude: 41.0082, longitude: 28.9784, timezone: "Europe/Istanbul" };
afterEach(() => vi.restoreAllMocks());

describe("public mini analysis", () => {
  it("never gives an ascendant without birth time", () => {
    expect(miniAnalysis({ date: "1990-05-15", place }).ascendant).toBeNull();
  });
  it("detects a real lunar sign change on the local birth date", () => {
    expect(miniAnalysis({ date: "1990-05-01", place }).moonOptions).toEqual(["Yengeç", "Aslan"]);
  });
  it("uses the entered time and coordinates when available", () => {
    const chart = astro.computeChart(new Date("1990-05-15T07:30:00Z"), place.latitude, place.longitude);
    expect(miniAnalysis({ date: "1990-05-15", time: "10:30", place }).ascendant).toBe(astro.signOf(chart.angles.asc).name);
  });
  it("reports both Moon signs across the full local day rather than claiming a noon sign", () => {
    const compute = vi.spyOn(astro, "computeChart");
    const base = astro.computeChart(new Date("2026-12-07T12:00:00Z"), place.latitude, place.longitude);
    compute.mockImplementation(date => ({ ...base, planets: base.planets.map(p => p.key === "Moon" ? { ...p, lon: date.getTime() < new Date("2026-12-07T10:00:00Z").getTime() ? 29 : 31 } : p) }));
    const result = miniAnalysis({ date: "2026-12-07", place });
    expect(result.moonOptions).toEqual(["Koç", "Boğa"]);
    expect(result.sentences).toHaveLength(3);
    expect(compute.mock.calls.map(call => call[0].toISOString())).toContain("2026-12-06T21:00:00.000Z");
    expect(compute.mock.calls.map(call => call[0].toISOString())).toContain("2026-12-07T20:59:59.999Z");
  });
  it("does not make any outbound analysis request or persist birth data", () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    const local = vi.spyOn(Storage.prototype, "setItem");
    miniAnalysis({ date: "1990-05-15", time: "10:30", place });
    expect(fetch).not.toHaveBeenCalled();
    expect(local).not.toHaveBeenCalled();
  });
  it("rejects impossible dates instead of normalizing them", () => {
    expect(() => miniAnalysis({ date: "1990-02-30", place })).toThrow();
  });
});