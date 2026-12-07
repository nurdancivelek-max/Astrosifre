CREATE OR REPLACE FUNCTION public.create_club_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NEW.email IS NULL OR btrim(NEW.email) = '' THEN RAISE EXCEPTION 'Email required'; END IF;
 INSERT INTO public.profiles(id,email,display_name) VALUES(NEW.id,lower(btrim(NEW.email)),'');
 INSERT INTO public.club_memberships(user_id,status) VALUES(NEW.id,'pending');
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.issue_client_invitation(_email text, _request_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Invitation codes retired; apply on the website for administrator approval'; END $$;
CREATE OR REPLACE FUNCTION public.consume_client_invitation(_code text, _email text, _user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Invitation codes retired; administrator approval required'; END $$;
CREATE OR REPLACE FUNCTION public.claim_client_invitation(_code text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'Invitation codes retired; administrator approval required'; END $$;
COMMENT ON TABLE public.client_invitations IS 'DEPRECATED: retained historical invitations; new members apply without codes and require administrator approval';
COMMENT ON TABLE public.friend_invite_requests IS 'DEPRECATED: historical friend requests retained; friends apply directly on the website';
REVOKE EXECUTE ON FUNCTION public.request_friend_invitation(text) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.issue_client_invitation(text,uuid) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.consume_client_invitation(text,text,uuid) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_client_invitation(text) FROM PUBLIC,anon,authenticated;