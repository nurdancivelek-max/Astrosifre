import type { QueryClient } from "@tanstack/react-query";

/** Stop protected reads and erase all account data before ending a session. */
export async function endAccountSession(
  queryClient: QueryClient,
  signOut: () => Promise<{ error: unknown }>,
  leave: () => unknown,
) {
  await queryClient.cancelQueries();
  queryClient.clear();
  const { error } = await signOut();
  if (error) throw new Error("Çıkış tamamlanamadı. Lütfen yeniden deneyin.");
  await leave();
}