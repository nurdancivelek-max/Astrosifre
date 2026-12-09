import { describe, expect, it, vi } from 'vitest';
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => ({ middleware() { return this; }, inputValidator() { return this; }, handler(fn: unknown) { return fn; } }) }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
import { addManagedClient, getManagedClients } from '@/lib/managed-clients.functions';
import { decideVip } from '@/lib/club.functions';
const userId = '88132549-a704-4b09-88d5-042f74090963';
type Handler = (options: { data: unknown; context: { supabase: unknown; userId: string } }) => Promise<unknown>;
const call = (fn: unknown, db: unknown, data: unknown = {}) => (fn as Handler)({ data, context: { supabase: db, userId } });
describe('owner-controlled client management', () => {
  it('rejects nonadministrator approval before the approval RPC', async () => {
    const db = { rpc: vi.fn().mockResolvedValue({ data: false }), from: vi.fn() };
    await expect(call(decideVip, db, { userId: 'another-user', plan: 'gift' })).rejects.toThrow();
    expect(db.rpc).toHaveBeenCalledTimes(1);
    expect(db.from).not.toHaveBeenCalled();
  });
  it('allows administrator approval without checking email confirmation', async () => {
    const db = { rpc: vi.fn().mockResolvedValue({ data: true, error: null }) };
    expect(await call(decideVip, db, { userId: 'another-user', plan: 'gift' })).toEqual({ ok: true });
    expect(db.rpc.mock.calls.map(c => c[0])).toEqual(['has_role', 'approve_vip']);
  });
  it('rejects nonadministrator contact reads and writes', async () => {
    const db = { rpc: vi.fn().mockResolvedValue({ data: false }), from: vi.fn() };
    await expect(call(getManagedClients, db)).rejects.toThrow();
    await expect(call(addManagedClient, db, { email: 'client@example.test' })).rejects.toThrow();
    expect(db.from).not.toHaveBeenCalled();
  });
  it('records a nonmember without creating an authentication account', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const db = { rpc: vi.fn().mockResolvedValue({ data: true }), from: vi.fn((table: string) => table === 'profiles' ? { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) } : { insert }) };
    expect(await call(addManagedClient, db, { email: 'client@example.test' })).toEqual({ kind: 'recorded' });
    expect(insert).toHaveBeenCalledWith({ email: 'client@example.test', created_by: userId });
    expect(db.rpc).toHaveBeenCalledTimes(1);
  });
  it('approves an existing account instead of creating a second account', async () => {
    const db = { rpc: vi.fn().mockResolvedValue({ data: true, error: null }), from: vi.fn(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: 'existing-user' }, error: null }) }) }) })) };
    expect(await call(addManagedClient, db, { email: 'client@example.test' })).toEqual({ kind: 'approved' });
    expect(db.rpc).toHaveBeenLastCalledWith('approve_vip', { _user_id: 'existing-user', _plan: 'gift' });
    expect(db.from).toHaveBeenCalledTimes(1);
  });
});