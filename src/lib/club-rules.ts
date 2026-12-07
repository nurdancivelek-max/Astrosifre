import { z } from "zod";
import { computeChart } from "@/lib/astro";
import { localToUtc } from "@/lib/geo";
export const MEMBERSHIP_PLANS = [
  { id: "monthly", label: "1 Aylık", price: 200, months: 1 },
  { id: "quarterly", label: "3 Aylık", price: 500, months: 3 },
  { id: "halfyear", label: "6 Aylık", price: 850, months: 6 },
  { id: "annual", label: "1 Yıllık", price: 1200, months: 12 },
] as const;
export const planSchema = z.enum(["monthly", "quarterly", "halfyear", "annual"]);
export const vipDecisionSchema = z.enum(["gift", "decline"], { error: "Ücretli üyelikler şimdilik kapalı; yalnızca ücretsiz ön kayıt alınır." });
export const clubBirthSchema = z.object({
  name: z.string().trim().max(80).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => {
    const parsed = new Date(`${d}T12:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === d && d >= "1800-01-01" && d <= new Date().toISOString().slice(0,10);
  }, "Geçerli bir doğum tarihi girin."),
  time: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
  place: z.object({ name: z.string().min(1).max(200), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), timezone: z.string().max(80).refine(t => { try { new Intl.DateTimeFormat("tr", { timeZone: t }).format(); return !!t; } catch { return false; } }) }),
});
export type ClubBirth = z.infer<typeof clubBirthSchema>;
export function readBirth(value: unknown): ClubBirth | null { const r = clubBirthSchema.safeParse(value); return r.success ? r.data : null; }
export function birthChart(b: ClubBirth) { return computeChart(localToUtc(b.date, b.time || "12:00", b.place.timezone), b.place.latitude, b.place.longitude); }
export function activeVip(m: { status: string; ends_at: string | null } | null | undefined, now = new Date()) { return !!m && m.status === "active" && !!m.ends_at && new Date(m.ends_at).getTime() > now.getTime(); }
export function canAddPartner(slots: number[], slot: number, vip: boolean) { return vip && (slot === 1 || slot === 2) && !slots.includes(slot); }
export function transitRangeDays(from: string, to: string) {
  const start = new Date(`${from}T12:00:00Z`), end = new Date(`${to}T12:00:00Z`);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start.toISOString().slice(0,10) !== from || end.toISOString().slice(0,10) !== to || end < start) throw new Error("Bitiş tarihi başlangıçtan önce olamaz; geçerli tarihler seçin.");
  return Math.round((end.getTime()-start.getTime())/86400000);
}
