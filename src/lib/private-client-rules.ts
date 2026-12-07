import { z } from "zod";
import { clubBirthSchema } from "./club-rules";

export const PARTNER_NOTICE_VERSION = "partner-notice-draft-2026-12-07";
export const invitationCodeSchema = z.string().trim().regex(/^[a-f0-9]{64}$/, "Kişisel davet kodunuzu girin.");
export const invitationEmailSchema = z.string().trim().email().max(255).transform(s => s.toLowerCase());
export const invitationRegistrationSchema = z.object({
  email: invitationEmailSchema,
  code: invitationCodeSchema,
  password: z.string().min(8, 'Şifreniz en az 8 karakter olmalıdır.').max(128),
});
export type InvitationRegistration = z.infer<typeof invitationRegistrationSchema>;
export const partnerInputSchema = z.object({
  slot: z.union([z.literal(1), z.literal(2)]),
  birth: clubBirthSchema.transform(b => ({ date: b.date, time: b.time, place: b.place })),
  noticeRead: z.literal(true),
  authorized: z.literal(true),
});
export const privacyRequestSchema = z.object({
  kind: z.enum(["account_delete", "data_delete", "partner_delete"]),
  details: z.string().trim().max(2000).default(""),
});
export const PRIVACY_KINDS = { account_delete: "Hesabımı silme talebi", data_delete: "Verilerimi silme talebi", partner_delete: "Partner verisini silme / yetkiyi geri çekme" } as const;

export function clientAccess(isAdmin: boolean, active: boolean) {
  return isAdmin ? "admin" : active ? "client" : "invited";
}