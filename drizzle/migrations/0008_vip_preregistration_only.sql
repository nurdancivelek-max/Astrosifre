CREATE OR REPLACE FUNCTION public.approve_vip(_user_id uuid, _plan text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$ BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
 IF NOT public.confirmed_account(_user_id) THEN RAISE EXCEPTION 'Email confirmation required'; END IF;
 IF _plan IS DISTINCT FROM 'gift' THEN RAISE EXCEPTION 'Paid memberships are paused; free preregistration only'; END IF;
 UPDATE public.club_memberships SET status='active',plan='gift',requested_plan=NULL,starts_at=CASE WHEN public.is_vip(_user_id) THEN starts_at ELSE now() END,ends_at=greatest(now(),COALESCE(ends_at,now()))+make_interval(months=>12),approved_by=auth.uid(),updated_at=now() WHERE user_id=_user_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Member not found'; END IF;
END $$;
COMMENT ON FUNCTION public.approve_vip(uuid,text) IS 'Paid memberships paused: free preregistration only. Admin-issued consulting gifts remain available until owner explicitly reopens sales.';
REVOKE ALL ON FUNCTION public.approve_vip(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_vip(uuid,text) TO authenticated;