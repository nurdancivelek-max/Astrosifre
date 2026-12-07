import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { invitationCodeSchema, invitationEmailSchema, invitationRegistrationSchema, privacyRequestSchema } from "./private-client-rules";

export const registerWithPersonalInvitation = createServerFn({ method: "POST" })
  .inputValidator(d => invitationRegistrationSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { registerInvitedAccount } = await import("./invitation-registration.server");
    return registerInvitedAccount(supabaseAdmin, data);
  });

export const getPrivateClientSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [friends, requests] = await Promise.all([
    context.supabase.from("friend_invite_requests").select("*").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50),
    context.supabase.from("privacy_requests").select("*").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50),
  ]);
  if (friends.error || requests.error) throw new Error("Talepleriniz yüklenemedi.");
  return { friends: friends.data, requests: requests.data };
});
export const getPrivateAdministration = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { requireClubAccess } = await import("./club-access.server");
  await requireClubAccess(context.supabase, context.userId, "admin");
  const [invitations, friends, requests] = await Promise.all([
    context.supabase.from("client_invitations").select("id,email,created_at,expires_at,claimed_at,revoked_at").order("created_at", { ascending: false }).limit(100),
    context.supabase.from("friend_invite_requests").select("*").eq("status", "pending").order("created_at").limit(100),
    context.supabase.from("privacy_requests").select("*").neq("status", "answered").order("created_at").limit(100),
  ]);
  if (invitations.error || friends.error || requests.error) throw new Error("Yönetim talepleri yüklenemedi.");
  return { invitations: invitations.data, friends: friends.data, requests: requests.data };
});
export const issueClientInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ email: invitationEmailSchema, requestId: z.string().uuid().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase.rpc("issue_client_invitation", { _email: data.email, ...(data.requestId ? { _request_id: data.requestId } : {}) });
    if (error) throw new Error("Davet oluşturulamadı; yönetici yetkisi gerekir.");
    return z.object({ id: z.string(), code: invitationCodeSchema, email: z.string(), expiresAt: z.string() }).parse(result);
  });
export const revokeClientInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("revoke_client_invitation", { _id: data.id });
    if (error) throw new Error("Davet iptal edilemedi.");
    return { ok: true };
  });
export const claimClientInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ code: invitationCodeSchema }).parse(d)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("claim_client_invitation", { _code: data.code });
    if (error) throw new Error("Davet geçersiz, kullanılmış veya bu e-posta adresine ait değil.");
    return { ok: true };
  });
export const requestFriendInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ email: invitationEmailSchema }).parse(d)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("request_friend_invitation", { _email: data.email });
    if (error) throw new Error("İstek alınamadı. Aktif danışan erişimi ve en fazla üç bekleyen istek gerekir; aynı isteği tekrar göndermeyin.");
    return { ok: true };
  });
export const rejectFriendInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("reject_friend_invitation", { _id: data.id });
    if (error) throw new Error("İstek reddedilemedi.");
    return { ok: true };
  });
export const submitPrivacyRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => privacyRequestSchema.parse(d)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("submit_privacy_request", { _kind: data.kind, _details: data.details });
    if (error) throw new Error("Talep alınamadı. E-postanızı doğrulayın; aynı türde açık talebiniz varsa yanıtını bekleyin.");
    return { ok: true };
  });
export const reviewPrivacyRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ id: z.string().uuid(), status: z.enum(["reviewing", "answered"]), response: z.string().trim().max(2000).default("") }).refine(d => d.status !== "answered" || d.response.length >= 10, "Yanıtınızı yazın.").parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("review_privacy_request", { _id: data.id, _status: data.status, _response: data.response });
    if (error) throw new Error("Talep yanıtlanamadı.");
    return { ok: true };
  });