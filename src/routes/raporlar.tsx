import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/raporlar")({ beforeLoad: () => { throw redirect({ to: "/portal", replace: true }); } });
