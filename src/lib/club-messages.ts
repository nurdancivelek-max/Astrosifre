import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";

export const MESSAGE_PAGE_SIZE = 100;
export const olderMessagesSchema = z.object({
  userId: z.string().uuid(),
  before: z.object({ createdAt: z.string().datetime({ offset: true }), id: z.string().uuid() }),
});

export function mergeMessages(...pages: Tables<"club_messages">[][]) {
  return [...new Map(pages.flat().map(m => [m.id, m])).values()].sort((a, b) =>
    a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}