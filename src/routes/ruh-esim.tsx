import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/ruh-esim")({ head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }), beforeLoad: () => { throw redirect({ to: "/portal/sinastri", replace: true }); } });
