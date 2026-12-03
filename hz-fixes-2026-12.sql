-- Horizon: تعديلات 2026-12. اتطبّقت فعلًا على مشروع Supabase كـ migration اسمها hz_fixes_2026_12_perf_owner_name.
-- الملف ده للأرشيف/إعادة التنفيذ على بيئة تانية. آمن للإعادة.

-- (12) الاسم من خانة التسجيل
create or replace function public.hz_handle_new_user() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  begin
    insert into public.hz_profiles(id,email,role,full_name)
    values(new.id,new.email,case when new.raw_user_meta_data->>'role'='provider' then 'provider' else 'client' end,
           nullif(left(trim(coalesce(new.raw_user_meta_data->>'full_name','')),80),''))
    on conflict (id) do nothing;
  exception when others then null;
  end;
  return new;
end $$;

-- (3) المالك من جدول hz_admins بدل إيميل ثابت
create or replace function public.hz_is_owner() returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists(select 1 from public.hz_admins where user_id = auth.uid())
$$;
drop policy if exists hz_fb_admin on public.hz_feedback;
drop policy if exists hz_prov_admin on public.hz_providers;
drop policy if exists "hz_settings owner insert" on public.hz_settings;
drop policy if exists "hz_settings owner update" on public.hz_settings;
drop policy if exists hz_settings_owner_read on public.hz_settings;

-- (2) سرعة طلبات المورد
create index if not exists hz_qr_status_created_idx on public.hz_quote_requests(status, created_at desc);
create index if not exists hz_qr_section_status_idx on public.hz_quote_requests(section, status);
create index if not exists hz_pi_provider_section_idx on public.hz_price_items(provider_id, section) where coalesce(active, true);

create or replace function public.hz_my_priced_sections() returns text[]
language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(distinct i.section), '{}'::text[])
  from public.hz_price_items i
  where i.provider_id = auth.uid() and coalesce(i.active, true) and i.price is not null
    and exists (select 1 from public.hz_providers p where p.user_id = auth.uid() and p.verified)
$$;
revoke all on function public.hz_my_priced_sections() from public, anon;
grant execute on function public.hz_my_priced_sections() to authenticated;

drop policy if exists "qr read matching providers" on public.hz_quote_requests;
create policy "qr read matching providers" on public.hz_quote_requests for select to authenticated using (
  chosen_provider is null and section in (select unnest(public.hz_my_priced_sections()))
);
drop policy if exists "qr read owner" on public.hz_quote_requests;
create policy "qr read owner" on public.hz_quote_requests for select to authenticated using (
  (select public.hz_is_owner()) or (select public.hz_is_admin())
);
