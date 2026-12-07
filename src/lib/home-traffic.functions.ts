import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const getHomeTraffic = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { readHomeTraffic } = await import('./home-traffic.server');
    return readHomeTraffic(context.supabase, context.userId);
  });
