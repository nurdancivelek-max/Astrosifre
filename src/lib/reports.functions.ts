import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { REPORTS, deliverAfter } from "./report-rules";
import { analystCodeSchema } from "./analysis-desks";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const schema = z.object({
  email: z.string().trim().email().max(255),
  analystCode: analystCodeSchema.default("ALTAIR"),
  reportId: z.enum(["natal-ozet", "yillik-transit"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  placeName: z.string().min(1).max(200),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().min(1).max(64),
});

export const requestFreeReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireClubAccess } = await import("./club-access.server");
    await requireClubAccess(context.supabase, context.userId, "admin");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Simple abuse guard: one pending request per email + report type.
    const { count, error: countError } = await supabaseAdmin
      .from("report_requests")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email.toLowerCase())
      .eq("report_type", data.reportId)
      .eq("status", "queued");
    if (countError) return { ok: false as const, error: "Sıra kontrol edilemedi, lütfen tekrar deneyin." };
    if ((count ?? 0) > 0) return { ok: false as const, error: "Bu rapor için zaten sırada bir talebiniz var." };

    const due = deliverAfter(data.reportId, new Date());
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("report_requests").insert({
      id, analyst_code: data.analystCode,
      email: data.email.toLowerCase(), report_type: data.reportId, tier: "free",
      birth_date: data.date, birth_time: data.time, place_name: data.placeName,
      latitude: data.latitude, longitude: data.longitude, timezone: data.timezone,
      deliver_after: due.toISOString(),
    });
    if (error) return { ok: false as const, error: "Talep kaydedilemedi, lütfen tekrar deneyin." };
    const { count: queue } = await supabaseAdmin
      .from("report_requests").select("id", { count: "exact", head: true }).eq("status", "queued");
    return { ok: true as const, deliverAfter: due.toISOString(), title: REPORTS.find((r) => r.id === data.reportId)?.title ?? "Rapor", queue: queue ?? 1, analystCode: data.analystCode, reference: id };
  });
