import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/yukselen")({ beforeLoad: () => { throw redirect({ to: "/portal", replace: true }); } });
