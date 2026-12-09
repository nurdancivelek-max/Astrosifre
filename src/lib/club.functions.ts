import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { clubBirthSchema, planSchema, vipDecisionSchema } from "@/lib/club-rules";
import { MESSAGE_PAGE_SIZE, olderMessagesSchema } from "@/lib/club-messages";
import { partnerInputSchema, PARTNER_NOTICE_VERSION } from "./private-client-rules";

export const getClub = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { supabase: db, userId } = context;
  const [profile, membership, role, partners, messages] = await Promise.all([
    db.from("profiles").select("*").eq("id", userId).single(),
    db.from("club_memberships").select("*").eq("user_id", userId).single(),
    db.rpc("has_role", { _user_id: userId, _role: "admin" }),
    db.from("partner_charts").select("*").eq("user_id", userId).order("slot"),
    db.from("club_messages").select("*").eq("user_id", userId).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(MESSAGE_PAGE_SIZE),
  ]);
  for (const r of [profile, membership, role, partners, messages]) if (r.error) throw new Error("Hesap bilgileri yüklenemedi.");
  return { profile: profile.data!, membership: membership.data!, isAdmin: role.data === true, partners: partners.data ?? [], messages: (messages.data ?? []).reverse() };
});
export const saveClubProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => clubBirthSchema.parse(d)).handler(async ({ data, context }) => {
  const { requireClubAccess } = await import("./club-access.server");
  await requireClubAccess(context.supabase, context.userId, "vip");
  const { error } = await context.supabase.from("profiles").update({ birth_data: data, display_name: data.name || "Danışan" }).eq("id",context.userId);
  if (error) throw new Error("Haritanız kaydedilemedi. Kayıtlı doğum bilgileri yalnızca AstroŞifre tarafından düzeltilebilir.");
  return { ok: true };
});
export const requestVip = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => z.object({ plan: planSchema }).parse(d)).handler(async () => {
  throw new Error("Herkese açık kayıt ve ön kayıt kapalıdır. Kulüp davetle üye alır.");
});
export const savePartner = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => partnerInputSchema.parse(d)).handler(async ({data,context}) => {
  const { requireClubAccess } = await import("./club-access.server");
  await requireClubAccess(context.supabase, context.userId, "vip");
  const { error } = await context.supabase.from("partner_charts").insert({ user_id: context.userId, slot: data.slot, birth_data: data.birth, notice_version: PARTNER_NOTICE_VERSION, authorization_at: new Date().toISOString() });
  if (error) throw new Error("Partner kaydedilemedi. Aktif VIP üyeliği ve boş bir partner yuvası gerekir."); return { ok: true };
});
export const sendClubMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => z.object({ body: z.string().trim().min(1).max(4000), userId: z.string().uuid().optional() }).parse(d)).handler(async ({data,context}) => {
  const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (roleError || (data.userId && data.userId !== context.userId && !admin)) throw new Error("Bu görüşmeye erişiminiz yok.");
  const { error } = await context.supabase.from("club_messages").insert({ user_id: admin && data.userId ? data.userId : context.userId, sender_id: context.userId, sender_kind: admin ? "team" : "client", body: data.body });
  if (error) throw new Error("Mesaj gönderilemedi. Yeni mesajlar için aktif VIP üyeliği gerekir."); return { ok: true };
});
export const getAstrolog = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => z.object({ page: z.number().int().min(0).default(0), search: z.string().trim().max(80).default("") }).parse(d ?? {})).handler(async ({data,context}) => {
  const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!admin) return { allowed: false as const, viewerId: context.userId, profiles: [], memberships: [], messages: [] };
  let q = context.supabase.from("profiles").select("*").order("created_at", { ascending: false }).range(data.page*50,data.page*50+49);
  if (data.search) q = q.ilike("email", `%${data.search.replace(/[%_]/g, "")}%`);
  const p = await q; if (p.error) throw new Error("Danışan listesi yüklenemedi.");
  const ids = (p.data ?? []).map(x => x.id);
  const m = ids.length ? await context.supabase.from("club_memberships").select("*").in("user_id", ids) : { data: [], error: null };
  if (m.error) throw new Error("Üyelikler yüklenemedi.");
  // Each client gets their own latest preview; a busy thread cannot hide others.
  const messages: import("@/integrations/supabase/types").Tables<"club_messages">[] = [];
  for (let offset = 0; offset < ids.length; offset += 6) {
    const latest = await Promise.all(ids.slice(offset, offset + 6).map(id =>
      context.supabase.from("club_messages").select("*").eq("user_id", id)
        .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(1)));
    for (const r of latest) {
      if (r.error) throw new Error("Mesajlar yüklenemedi.");
      messages.push(...(r.data ?? []));
    }
  }
  return { allowed: true as const, viewerId: context.userId, profiles: p.data ?? [], memberships: m.data ?? [], messages };
});
export const decideVip = createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d) => z.object({ userId:z.string().uuid(), plan:vipDecisionSchema }).parse(d)).handler(async ({data,context}) => {
  const { requireClubAccess } = await import('./club-access.server');
  await requireClubAccess(context.supabase, context.userId, 'admin');
  if(data.plan === "gift" && data.userId === context.userId) throw new Error("Yönetici erişimi danışan üyeliğinden ayrıdır.");
  const r = data.plan === "decline" ? await context.supabase.rpc("decline_vip",{_user_id:data.userId}) : await context.supabase.rpc("approve_vip",{_user_id:data.userId,_plan:data.plan});
  if (r.error) throw new Error(data.plan === 'decline' ? 'Danışan erişimi kapatılamadı.' : 'Danışan onaylanamadı; kayıt bulunamadı veya yönetici hesabına danışan erişimi isteniyor.'); return {ok:true};
});

export const getClubThread = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({userId:z.string().uuid()}).parse(d)).handler(async({data,context})=>{
 const {data:admin,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(error||!admin) throw new Error('Bu görüşmeye erişiminiz yok.');
 const [p,m]=await Promise.all([context.supabase.from('profiles').select('*').eq('id',data.userId).single(),context.supabase.from('club_messages').select('*').eq('user_id',data.userId).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(MESSAGE_PAGE_SIZE)]);
 if(p.error||m.error) throw new Error('Görüşme yüklenemedi.');
 return {profile:p.data,messages:m.data.reverse()};
});

export const getOlderClubMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(d => olderMessagesSchema.parse(d))
  .handler(async ({ data, context }) => {
    if (data.userId !== context.userId) {
      const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
      if (error || !admin) throw new Error("Bu görüşmeye erişiminiz yok.");
    }
    const { createdAt, id } = data.before;
    const { data: rows, error } = await context.supabase.from("club_messages").select("*")
      .eq("user_id", data.userId)
      .or(`created_at.lt.${createdAt},and(created_at.eq.${createdAt},id.lt.${id})`)
      .order("created_at", { ascending: false }).order("id", { ascending: false })
      .limit(MESSAGE_PAGE_SIZE + 1);
    if (error) throw new Error("Eski mesajlar yüklenemedi.");
    return { messages: (rows ?? []).slice(0, MESSAGE_PAGE_SIZE).reverse(), hasMore: (rows?.length ?? 0) > MESSAGE_PAGE_SIZE };
  });
