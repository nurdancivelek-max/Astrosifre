CREATE OR REPLACE FUNCTION public.request_vip(_plan text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 RAISE EXCEPTION 'Public registration and preregistration are closed; administrator invitation required';
END $$;
REVOKE ALL ON FUNCTION public.request_vip(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.request_vip(text) TO service_role;