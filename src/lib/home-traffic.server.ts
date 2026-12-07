import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { requireClubAccess } from './club-access.server';

// Captured homepage report; deliberately not presented as a live counter.
export async function readHomeTraffic(db: SupabaseClient<Database>, userId: string) {
  await requireClubAccess(db, userId, 'admin');
  return {
    measuredAt: '2026-12-07T18:49:54Z',
    from: '2026-11-30T18:49:54Z',
    to: '2026-12-07T18:49:54Z',
    daily: [
      { date: '2026-12-07', country: 'TR', visits: 3, views: 4 },
      { date: '2026-12-05', country: 'TR', visits: 1, views: 1 },
      { date: '2026-12-04', country: 'TR', visits: 2, views: 3 },
    ],
    cityAvailable: false as const,
    live: false as const,
  };
}
