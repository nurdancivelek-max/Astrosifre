import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { readHomeTraffic } from '@/lib/home-traffic.server';

function db(data: boolean | null, error: unknown = null) {
  return { rpc: vi.fn().mockResolvedValue({ data, error }) } as unknown as SupabaseClient<Database>;
}
describe('homepage traffic access', () => {
  it('denies clients access to the traffic report', async () => {
    await expect(readHomeTraffic(db(false), 'client')).rejects.toThrow();
  });
  it('fails closed when role verification fails', async () => {
    await expect(readHomeTraffic(db(true, new Error('unavailable')), 'admin')).rejects.toThrow();
  });
  it('returns the measured homepage-only report to administrators without inventing city data', async () => {
    const result = await readHomeTraffic(db(true), 'admin');
    expect(result.daily.reduce((sum, row) => sum + row.visits, 0)).toBe(6);
    expect(result.daily.reduce((sum, row) => sum + row.views, 0)).toBe(8);
    expect(result.daily.every(row => row.country === 'TR')).toBe(true);
    expect(result.live).toBe(false);
    expect(result.cityAvailable).toBe(false);
  });
});
