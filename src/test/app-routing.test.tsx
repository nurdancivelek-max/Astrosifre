import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each(["/portal", "/portal/sinastri", "/portal/mesajlar", "/portal/hesap"])("keeps %s outside the authenticated layout", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.some(match => match.routeId === "/_authenticated")).toBe(false);
  });

  it("keeps the administrator workspace inside the authenticated layout", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/astrolog");
    expect(matches.some(match => match.routeId === "/_authenticated")).toBe(true);
  });

  it("opens rectification information publicly without account guards or data loaders", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/rektifikasyon");
    expect(matches.at(-1)?.routeId).toBe("/rektifikasyon");
    expect(matches.some(match => match.routeId === "/_authenticated")).toBe(false);
    const route = router.routesById["/rektifikasyon"];
    expect(route.options.beforeLoad).toBeUndefined();
    expect(route.options.loader).toBeUndefined();
  });
});
