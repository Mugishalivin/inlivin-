ALTER TABLE public.conversation_participants ADD COLUMN IF NOT EXISTS is_archived boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.set_chat_archived(_conversation_id uuid, _archived boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  UPDATE public.conversation_participants SET is_archived = _archived WHERE conversation_id = _conversation_id AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Chat not found or not permitted'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.set_chat_archived(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_chat_archived(uuid, boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.delete_chat_permanently(_conversation_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.conversations WHERE id = _conversation_id FOR UPDATE;
  IF NOT public.is_conversation_member(auth.uid(), _conversation_id) THEN RAISE EXCEPTION 'Chat not found or not permitted'; END IF;
  DELETE FROM public.conversations WHERE id = _conversation_id;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_chat_permanently(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.delete_chat_permanently(uuid) TO authenticated;