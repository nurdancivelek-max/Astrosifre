import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function requireClubAccess(db: SupabaseClient<Database>, userId: string, access: "vip" | "admin") {
  const result = access === "admin"
    ? await db.rpc("has_role", { _user_id: userId, _role: "admin" })
    : await db.rpc("is_vip", { _user_id: userId });
  if (result.error || result.data !== true) throw new Error(access === "admin" ? "Bu alan yalnızca AstroŞifre Ekibi’ne açıktır." : "Bu rapor için aktif VIP üyeliği gerekir.");
}