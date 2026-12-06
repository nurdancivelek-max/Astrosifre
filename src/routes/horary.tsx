import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/horary")({ beforeLoad: () => { throw redirect({ to: "/astrolog", replace: true }); } });
