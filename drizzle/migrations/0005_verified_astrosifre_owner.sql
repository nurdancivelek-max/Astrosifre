CREATE FUNCTION public.sync_astrosifre_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' AND lower(COALESCE(OLD.email,''))='astrosifre@gmail.com' AND (lower(COALESCE(NEW.email,''))<>'astrosifre@gmail.com' OR NEW.email_confirmed_at IS NULL) THEN
  DELETE FROM public.user_roles WHERE user_id=NEW.id AND role='admin';
 END IF;
 IF lower(COALESCE(NEW.email,''))='astrosifre@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT(user_id,role) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_astrosifre_owner() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER astrosifre_verified_owner AFTER INSERT OR UPDATE OF email,email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.sync_astrosifre_owner();