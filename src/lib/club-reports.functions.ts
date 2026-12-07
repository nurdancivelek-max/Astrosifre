import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getDailyClubReport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: vip, error } = await context.supabase.rpc("is_vip", { _user_id: context.userId });
    if (error) throw new Error("Üyeliğiniz kontrol edilemedi.");
    if (!vip) {
      const admin = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
      if (admin.error || admin.data !== true) return null;
    }
    const { data: profile, error: profileError } = await context.supabase.from("profiles").select("birth_data").eq("id", context.userId).single();
    if (profileError) throw new Error("Haritanız yüklenemedi.");
    const { readBirth, birthChart } = await import("@/lib/club-rules");
    const birth = readBirth(profile.birth_data);
    if (!birth) return null;
    const { computeChart } = await import("@/lib/astro");
    const { dailyTransits, dailyTransitText } = await import("@/lib/daily-transits");
    const natal = birthChart(birth), today = computeChart(new Date(), birth.place.latitude, birth.place.longitude);
    return { natal, today, transits: dailyTransits(natal, today).map(t => ({ ...t, text: dailyTransitText(t) })) };
  });

export const getClubSynastry = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ slot: z.union([z.literal(1), z.literal(2)]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireClubAccess } = await import("@/lib/club-access.server");
    await requireClubAccess(context.supabase, context.userId, "vip");
    const [n, p] = await Promise.all([
      context.supabase.from("profiles").select("birth_data").eq("id", context.userId).single(),
      context.supabase.from("partner_charts").select("birth_data").eq("user_id", context.userId).eq("slot", data.slot).single(),
    ]);
    const { readBirth, birthChart } = await import("@/lib/club-rules");
    const natal = readBirth(n.data?.birth_data), partner = readBirth(p.data?.birth_data);
    if (n.error || p.error || !natal || !partner) throw new Error("Kayıtlı haritalar yüklenemedi.");
    const { crossAspects, crossText } = await import("@/lib/synastry");
    return { unknown: !natal.time || !partner.time, aspects: crossAspects(birthChart(natal), birthChart(partner)).map(a => ({ ...a, text: crossText(a) })) };
  });

export const getHoraryReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ question: z.string().trim().min(1).max(4000), house: z.union([z.literal(2),z.literal(4),z.literal(6),z.literal(7),z.literal(9),z.literal(10),z.literal(11)]), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireClubAccess } = await import("@/lib/club-access.server");
    await requireClubAccess(context.supabase, context.userId, "admin");
    const { computeChart } = await import("@/lib/astro");
    const { judgeHorary } = await import("@/lib/horary");
    const chart = computeChart(new Date(), data.latitude, data.longitude);
    return { chart, judge: judgeHorary(chart, data.house), q: data.question };
  });