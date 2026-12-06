import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/bizden-ne-olur")({ beforeLoad: () => { throw redirect({ to: "/portal/sinastri", replace: true }); } });
