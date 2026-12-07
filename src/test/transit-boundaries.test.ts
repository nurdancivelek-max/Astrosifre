import { describe, expect, it } from "vitest";
import { computeChart } from "@/lib/astro";
import { calculateCompositeTransits, scanCompositeRange } from "@/lib/composite-transits";
import type { CompositePlanet } from "@/lib/composite";

describe("composite selected period",()=>{
 const from=new Date("2026-06-01T12:00:00Z");
 const lon=computeChart(from,0,0).planets.find(p=>p.key==="Pluto")!.lon;
 const targets=[{key:"Sun",lon,isExact:true} as CompositePlanet];
 it("marks effects already active before and after a short selected period",()=>{
  const hit=calculateCompositeTransits(targets,from,1).find(t=>t.transit==="Pluto"&&t.aspect.angle===0)!;
  expect(hit.startsBeforeRange).toBe(true);expect(hit.endsAfterRange).toBe(true);
  expect(hit.start.getTime()).toBe(from.getTime());expect(hit.end.getTime()).toBe(from.getTime()+86400000);
 });
 it("batch merging preserves actual period boundaries and closest sample",async()=>{
  const direct=calculateCompositeTransits(targets,from,65,true);
  const batched=await scanCompositeRange(targets,from,65,true);
  expect(batched).toEqual(direct);
 });
});
