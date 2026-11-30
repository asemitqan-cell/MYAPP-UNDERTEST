-- ربط تليجرام للموردين (شغّله مرة واحدة في Supabase > SQL Editor)
create table if not exists public.hz_tg_links(
  user_id uuid primary key references auth.users(id) on delete cascade,
  chat_id bigint,
  token text unique,
  token_at timestamptz,
  linked_at timestamptz
);
alter table public.hz_tg_links enable row level security;
drop policy if exists "tg own select" on public.hz_tg_links;
drop policy if exists "tg own delete" on public.hz_tg_links;
create policy "tg own select" on public.hz_tg_links for select to authenticated using (user_id = auth.uid());
create policy "tg own delete" on public.hz_tg_links for delete to authenticated using (user_id = auth.uid());
-- مفيش insert/update من المتصفح: الكتابة بس من الدالة تحت ومن الفانكشن (service role)

-- المورد بيطلب رمز ربط لمرة واحدة (صالح ساعة)
create or replace function public.hz_tg_link_token() returns text
language plpgsql security definer set search_path=public as $$
declare t text := encode(gen_random_bytes(12),'hex');
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.hz_tg_links(user_id,token,token_at) values(auth.uid(),t,now())
  on conflict(user_id) do update set token=t, token_at=now();
  return t;
end $$;
revoke all on function public.hz_tg_link_token() from public, anon;
grant execute on function public.hz_tg_link_token() to authenticated;
