import { queryOptions } from "@tanstack/react-query";
import { getPrivateAdministration, getPrivateClientSettings } from "./private-client.functions";
export const privateSettingsQuery = () => queryOptions({ queryKey: ["private-settings"], queryFn: () => getPrivateClientSettings(), staleTime: 15000 });
export const privateAdminQuery = () => queryOptions({ queryKey: ["private-admin"], queryFn: () => getPrivateAdministration(), staleTime: 15000 });