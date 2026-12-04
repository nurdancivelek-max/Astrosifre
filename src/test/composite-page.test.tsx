import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as composite from "@/lib/composite";
import { Route } from "@/routes/bizden-ne-olur";

vi.mock("@/components/PlaceSearch", () => ({
  PlaceSearch: ({ onChange }: { onChange: (p: { name: string; latitude: number; longitude: number; timezone: string }) => void }) => (
    <button onClick={() => onChange({ name: "İstanbul", latitude: 41.01, longitude: 28.98, timezone: "Europe/Istanbul" })}>Yer seç</button>
  ),
}));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function openPage() {
  const Page = Route.options.component;
  if (!Page) throw new Error("Composite page missing");
  return render(<Page />);
}

function fillPeople(container: HTMLElement, unknown = false) {
  fireEvent.change(container.querySelector("#a-date") as HTMLInputElement, { target: { value: "1990-05-15" } });
  fireEvent.change(container.querySelector("#b-date") as HTMLInputElement, { target: { value: "1992-09-20" } });
  if (unknown) fireEvent.click(screen.getAllByRole("checkbox")[0]);
  else fireEvent.change(container.querySelector("#a-time") as HTMLInputElement, { target: { value: "10:30" } });
  fireEvent.change(container.querySelector("#b-time") as HTMLInputElement, { target: { value: "18:45" } });
  for (const button of screen.getAllByRole("button", { name: "Yer seç" })) fireEvent.click(button);
}

describe("Composite page calculation integration", () => {
  it("does not calculate incomplete birth inputs", () => {
    const calculate = vi.spyOn(composite, "calculateCompositeChart");
    openPage();
    fireEvent.click(screen.getByRole("button", { name: /İlişkinin Şifresini Çöz/ }));
    expect(calculate).not.toHaveBeenCalled();
  });

  it("passes the entered dates, times, coordinates and IANA zone to the existing engine", () => {
    const calculate = vi.spyOn(composite, "calculateCompositeChart");
    const { container } = openPage();
    fillPeople(container);
    fireEvent.click(screen.getByRole("button", { name: /İlişkinin Şifresini Çöz/ }));
    expect(calculate).toHaveBeenCalledWith(
      { date: "1990-05-15", time: "10:30", timeZone: "Europe/Istanbul", lat: 41.01, lon: 28.98 },
      { date: "1992-09-20", time: "18:45", timeZone: "Europe/Istanbul", lat: 41.01, lon: 28.98 },
    );
    const result = calculate.mock.results[0]?.value as composite.CompositeChart;
    expect(result.planets).toHaveLength(11);
    expect(result.planets.find((p) => p.key === "Sun")?.lon).toBeCloseTo(116.079, 2);
  });

  it("passes null rather than inventing a time when the birth time is unknown", () => {
    const calculate = vi.spyOn(composite, "calculateCompositeChart");
    const { container } = openPage();
    fillPeople(container, true);
    fireEvent.click(screen.getByRole("button", { name: /İlişkinin Şifresini Çöz/ }));
    expect(calculate.mock.calls[0]?.[0].time).toBeNull();
    const result = calculate.mock.results[0]?.value as composite.CompositeChart;
    expect(result.isExact).toBe(false);
    expect(result.planets.find((p) => p.key === "Moon")?.possibleArc?.arcLength).toBeGreaterThan(0);
    expect(result.houses).toBeNull();
  });
});