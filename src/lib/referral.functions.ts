import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Legacy shared codes are disabled; personal invitations are issued by administrators.
export const getMyReferral = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    return { code: null, count: 0, earlyAccess: false };
  });

/** Old links never grant credit or access. */
export const claimReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ code: z.string().trim().toLowerCase() }).parse(input))
  .handler(async () => {
    return { ok: false as const };
  });
