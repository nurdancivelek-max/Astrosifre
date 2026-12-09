CREATE OR REPLACE FUNCTION public.approve_vip(_user_id uuid, _plan text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
 IF _user_id=auth.uid() OR public.has_role(_user_id,'admin') THEN RAISE EXCEPTION 'Administrator access is separate from client membership'; END IF;
 IF _plan IS DISTINCT FROM 'gift' THEN RAISE EXCEPTION 'Paid memberships are paused'; END IF;
 UPDATE public.club_memberships SET status='active',plan='gift',requested_plan=NULL,starts_at=CASE WHEN public.is_vip(_user_id) THEN starts_at ELSE now() END,ends_at=greatest(now(),COALESCE(ends_at,now()))+make_interval(months=>12),approved_by=auth.uid(),updated_at=now() WHERE user_id=_user_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Member not found'; END IF;
END $function$;
REVOKE ALL ON FUNCTION public.approve_vip(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_vip(uuid,text) TO authenticated, service_role;
CREATE TABLE public.managed_clients (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND length(email) <= 254 AND email LIKE '%@%'),
 created_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.managed_clients TO authenticated;
GRANT ALL ON public.managed_clients TO service_role;
ALTER TABLE public.managed_clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY managed_clients_read ON public.managed_clients FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY managed_clients_insert ON public.managed_clients FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND public.has_role(auth.uid(),'admin'));
COMMENT ON TABLE public.managed_clients IS 'Admin-only nonmember contacts. Never automatically attach private records to accounts by email.';