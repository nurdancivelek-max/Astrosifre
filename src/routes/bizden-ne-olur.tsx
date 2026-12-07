import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/bizden-ne-olur")({ head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }), beforeLoad: () => { throw redirect({ to: "/portal/sinastri", replace: true }); } });
