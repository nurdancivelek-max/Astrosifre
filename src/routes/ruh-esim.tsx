import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/ruh-esim")({ beforeLoad: () => { throw redirect({ to: "/portal/sinastri", replace: true }); } });
