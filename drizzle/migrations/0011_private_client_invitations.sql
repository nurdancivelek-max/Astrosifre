CREATE TABLE public.client_invitations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL, code_hash text NOT NULL UNIQUE,
 created_by uuid NOT NULL, referrer_id uuid, claimed_by uuid, created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT (now()+interval '14 days'), claimed_at timestamptz, revoked_at timestamptz
);
GRANT SELECT ON public.client_invitations TO authenticated;
GRANT ALL ON public.client_invitations TO service_role;
ALTER TABLE public.client_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY invitation_admin_read ON public.client_invitations FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX client_invitations_email_idx ON public.client_invitations(email);
CREATE INDEX client_invitations_claimed_by_idx ON public.client_invitations(claimed_by);
CREATE TABLE public.friend_invite_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, email text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 invitation_id uuid REFERENCES public.client_invitations(id), created_at timestamptz NOT NULL DEFAULT now(), reviewed_by uuid, reviewed_at timestamptz
);
GRANT SELECT ON public.friend_invite_requests TO authenticated;
GRANT ALL ON public.friend_invite_requests TO service_role;
ALTER TABLE public.friend_invite_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY friend_request_read ON public.friend_invite_requests FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE INDEX friend_request_user_idx ON public.friend_invite_requests(user_id);
CREATE INDEX friend_request_invitation_idx ON public.friend_invite_requests(invitation_id);
CREATE UNIQUE INDEX friend_pending_email_idx ON public.friend_invite_requests(user_id,email) WHERE status='pending';
CREATE TABLE public.privacy_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, kind text NOT NULL CHECK(kind IN ('account_delete','data_delete','partner_delete')),
 details text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','reviewing','answered')),
 response text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), reviewed_by uuid, reviewed_at timestamptz
);
GRANT SELECT ON public.privacy_requests TO authenticated;
GRANT ALL ON public.privacy_requests TO service_role;
ALTER TABLE public.privacy_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY privacy_request_read ON public.privacy_requests FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE INDEX privacy_requests_user_idx ON public.privacy_requests(user_id);
CREATE UNIQUE INDEX privacy_pending_kind_idx ON public.privacy_requests(user_id,kind) WHERE status IN ('pending','reviewing');
ALTER TABLE public.partner_charts ADD COLUMN IF NOT EXISTS notice_version text, ADD COLUMN IF NOT EXISTS authorization_at timestamptz;

CREATE OR REPLACE FUNCTION public.issue_client_invitation(_email text,_request_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''); e text:=lower(btrim(_email)); rid uuid; ref uuid;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
 IF e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(e)>255 THEN RAISE EXCEPTION 'Invalid email'; END IF;
 IF _request_id IS NOT NULL THEN SELECT user_id INTO ref FROM public.friend_invite_requests WHERE id=_request_id AND email=e AND status='pending' FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Pending request required'; END IF; END IF;
 UPDATE public.client_invitations SET revoked_at=now() WHERE email=e AND claimed_at IS NULL AND revoked_at IS NULL;
 INSERT INTO public.client_invitations(email,code_hash,created_by,referrer_id) VALUES(e,encode(sha256(convert_to(c,'UTF8')),'hex'),auth.uid(),ref) RETURNING id INTO rid;
 IF _request_id IS NOT NULL THEN UPDATE public.friend_invite_requests SET status='approved',invitation_id=rid,reviewed_by=auth.uid(),reviewed_at=now() WHERE id=_request_id; END IF;
 RETURN jsonb_build_object('id',rid,'code',c,'email',e,'expiresAt',now()+interval '14 days');
END $$;
CREATE OR REPLACE FUNCTION public.revoke_client_invitation(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
 UPDATE public.client_invitations SET revoked_at=now() WHERE id=_id AND claimed_at IS NULL;
END $$;
CREATE OR REPLACE FUNCTION public.consume_client_invitation(_code text,_email text,_user_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE invitation public.client_invitations;
BEGIN
 SELECT * INTO invitation FROM public.client_invitations WHERE code_hash=encode(sha256(convert_to(btrim(_code),'UTF8')),'hex') AND email=lower(btrim(_email)) AND revoked_at IS NULL AND claimed_at IS NULL AND expires_at>now() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Valid personal invitation required'; END IF;
 UPDATE public.client_invitations SET claimed_by=_user_id,claimed_at=now() WHERE id=invitation.id;
END $$;
REVOKE ALL ON FUNCTION public.consume_client_invitation(text,text,uuid) FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.create_club_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM public.consume_client_invitation(COALESCE(NEW.raw_user_meta_data->>'invitation_code',''),COALESCE(NEW.email,''),NEW.id);
 INSERT INTO public.profiles(id,email,display_name) VALUES(NEW.id,COALESCE(NEW.email,''),'');
 INSERT INTO public.club_memberships(user_id,status) VALUES(NEW.id,'pending');
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.claim_client_invitation(_code text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e text;
BEGIN
 IF auth.uid() IS NULL OR NOT public.confirmed_account(auth.uid()) THEN RAISE EXCEPTION 'Confirmed account required'; END IF;
 SELECT email INTO e FROM public.profiles WHERE id=auth.uid();
 PERFORM public.consume_client_invitation(_code,e,auth.uid());
 UPDATE public.club_memberships SET status=CASE WHEN public.is_vip(auth.uid()) THEN status ELSE 'pending' END,updated_at=now() WHERE user_id=auth.uid();
END $$;
CREATE OR REPLACE FUNCTION public.request_friend_invitation(_email text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e text:=lower(btrim(_email));
BEGIN
 IF NOT public.is_vip(auth.uid()) OR NOT public.confirmed_account(auth.uid()) THEN RAISE EXCEPTION 'Active client required'; END IF;
 IF e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(e)>255 THEN RAISE EXCEPTION 'Invalid email'; END IF;
 IF EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND lower(email)=e) THEN RAISE EXCEPTION 'Cannot invite yourself'; END IF;
 IF (SELECT count(*) FROM public.friend_invite_requests WHERE user_id=auth.uid() AND status='pending')>=3 THEN RAISE EXCEPTION 'Three pending requests maximum'; END IF;
 INSERT INTO public.friend_invite_requests(user_id,email) VALUES(auth.uid(),e);
END $$;
CREATE OR REPLACE FUNCTION public.reject_friend_invitation(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
 UPDATE public.friend_invite_requests SET status='rejected',reviewed_by=auth.uid(),reviewed_at=now() WHERE id=_id AND status='pending';
END $$;
CREATE OR REPLACE FUNCTION public.submit_privacy_request(_kind text,_details text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT public.confirmed_account(auth.uid()) THEN RAISE EXCEPTION 'Confirmed account required'; END IF;
 IF _kind NOT IN ('account_delete','data_delete','partner_delete') OR length(_details)>2000 THEN RAISE EXCEPTION 'Invalid request'; END IF;
 INSERT INTO public.privacy_requests(user_id,kind,details) VALUES(auth.uid(),_kind,btrim(_details));
END $$;
CREATE OR REPLACE FUNCTION public.review_privacy_request(_id uuid,_status text,_response text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
 IF _status NOT IN ('reviewing','answered') OR length(_response)>2000 OR (_status='answered' AND length(btrim(_response))<10) THEN RAISE EXCEPTION 'Response required'; END IF;
 UPDATE public.privacy_requests SET status=_status,response=btrim(_response),reviewed_by=auth.uid(),reviewed_at=now() WHERE id=_id;
END $$;
CREATE OR REPLACE FUNCTION public.validate_partner_birth() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.notice_version IS DISTINCT FROM 'partner-notice-draft-2026-12-07' OR NEW.authorization_at IS NULL THEN RAISE EXCEPTION 'Partner notice and authorization declaration required'; END IF;
 NEW.birth_data=jsonb_build_object('date',NEW.birth_data->'date','time',NEW.birth_data->'time','place',NEW.birth_data->'place','name','Partner '||NEW.slot);
 NEW.authorization_at=now();
 PERFORM public.validate_club_birth(NEW.birth_data); RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.protect_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.id IS DISTINCT FROM OLD.id OR NEW.email IS DISTINCT FROM OLD.email THEN RAISE EXCEPTION 'Identity cannot change'; END IF;
 IF NEW.birth_data IS DISTINCT FROM OLD.birth_data AND NOT public.has_role(auth.uid(),'admin') THEN
 IF NOT public.is_vip(auth.uid()) THEN RAISE EXCEPTION 'Approved client required'; END IF;
 IF OLD.birth_data IS NOT NULL THEN RAISE EXCEPTION 'Birth profile is locked; contact AstroŞifre'; END IF;
 END IF;
 PERFORM public.validate_club_birth(NEW.birth_data); RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.issue_client_invitation(text,uuid),public.revoke_client_invitation(uuid),public.claim_client_invitation(text),public.request_friend_invitation(text),public.reject_friend_invitation(uuid),public.submit_privacy_request(text,text),public.review_privacy_request(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.issue_client_invitation(text,uuid),public.revoke_client_invitation(uuid),public.claim_client_invitation(text),public.request_friend_invitation(text),public.reject_friend_invitation(uuid),public.submit_privacy_request(text,text),public.review_privacy_request(uuid,text,text) TO authenticated,service_role;
COMMENT ON TABLE public.referral_codes IS 'DEPRECATED: reusable referral codes do not grant client invitations; use client_invitations';
COMMENT ON TABLE public.referrals IS 'DEPRECATED: legacy referral credit no longer grants access';