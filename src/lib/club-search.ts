import { z } from 'zod';
import { fallback } from '@tanstack/zod-adapter';
export const clubSearchSchema = z.object({ page: fallback(z.number(), 0).default(0), search: fallback(z.string(), '').default('') });
export function safeClubSearch(page: number, search: string) { return { page: Math.max(0, Math.floor(Number.isFinite(page) ? page : 0)), search: search.trim().slice(0, 80) }; }
