import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/dogum-haritasi")({ head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }), beforeLoad: () => { throw redirect({ to: "/portal", replace: true, headers: { "X-Robots-Tag": "noindex, nofollow, noarchive", "Cache-Control": "private, no-store" } }); } });
