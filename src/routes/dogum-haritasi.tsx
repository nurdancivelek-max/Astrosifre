import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/dogum-haritasi")({ beforeLoad: () => { throw redirect({ to: "/portal", replace: true }); } });
