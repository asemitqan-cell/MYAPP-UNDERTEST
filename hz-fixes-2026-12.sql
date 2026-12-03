-- Horizon: تعديلات 2026-12 (شغّل الملف كله مرة واحدة في Supabase > SQL Editor، وبعدين الفحوصات اللي في الآخر كل واحدة لوحدها)
-- كل الأوامر آمنة للإعادة (if not exists / or replace).

-- ============================================================================
-- (2) سرعة صندوق طلبات المورد: indexes + سياسة قراءة بتتحسب مرة واحدة بدل كل صف
-- ============================================================================
create index if not exists hz_qr_status_created_idx on public.hz_quote_requests(status, created_at desc);
create index if not exists hz_qr_user_created_idx   on public.hz_quote_requests(user_id, created_at desc);
create index if not exists hz_qr_section_status_idx on public.hz_quote_requests(section, status);
create index if not exists hz_pi_provider_section_idx on public.hz_price_items(provider_id, section) where coalesce(active, true);
create index if not exists hzq_offers_request_idx   on public.hzq_offers(request_id);
create index if not exists hzq_offers_provider_created_idx on public.hzq_offers(provider_id, created_at desc);
create index if not exists hzq_deals_request_idx    on public.hzq_deals(request_id);
create index if not exists hz_providers_user_verified_idx on public.hz_providers(user_id) where verified;

-- الأقسام اللي المورد الموثّق مسعّر فيها (بتتحسب مرة واحدة للاستعلام كله)
create or replace function public.hz_my_priced_sections() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct i.section), '{}'::text[])
  from public.hz_price_items i
  where i.provider_id = auth.uid() and coalesce(i.active, true) and i.price is not null
    and exists (select 1 from public.hz_providers p where p.user_id = auth.uid() and p.verified)
$$;
revoke all on function public.hz_my_priced_sections() from public, anon;
grant execute on function public.hz_my_priced_sections() to authenticated;

drop policy if exists "qr read matching providers" on public.hz_quote_requests;
create policy "qr read matching providers" on public.hz_quote_requests for select to authenticated using (
  chosen_provider is null
  and section = any ((select public.hz_my_priced_sections()))
);

-- ============================================================================
-- (12) الاسم من خانة التسجيل يتحفظ في البروفايل (بدل أول الإيميل)
-- ============================================================================
create or replace function public.hz_profile_name_from_meta() returns trigger
language plpgsql security definer set search_path = public as $$
declare nm text := nullif(trim(coalesce(new.raw_user_meta_data->>'full_name','')), '');
begin
  if nm is not null then
    begin
      insert into public.hz_profiles(id, email, full_name) values (new.id, new.email, left(nm, 80))
      on conflict (id) do update set full_name = coalesce(nullif(public.hz_profiles.full_name, ''), excluded.full_name);
    exception when others then null; -- التسجيل ما يفشلش بسبب الاسم
    end;
  end if;
  return new;
end $$;
drop trigger if exists hz_profile_name_from_meta_trg on auth.users;
create trigger hz_profile_name_from_meta_trg after insert on auth.users
for each row execute function public.hz_profile_name_from_meta();

-- ============================================================================
-- (3) فحص RLS — شغّل كل Query لوحده وراجع النتيجة
-- ============================================================================
-- (أ) أي جدول في public من غير RLS؟ المفروض ما يرجعش حاجة:
--   select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
--   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity order by 1;
-- (ب) سياسات القراءة المفتوحة للكل (using true). المفروض جداول المحتوى العام بس:
--   select tablename, policyname, roles from pg_policies where schemaname = 'public'
--     and cmd in ('SELECT','ALL') and regexp_replace(coalesce(qual,''),'[\s()]','','g') in ('true','') order by 1,2;
-- (ج) سياسات لسه معتمدة على إيميل ثابت بدل جدول hz_admins (لازم تتحوّل لـ hz_is_admin()/hz_is_owner()):
--   select tablename, policyname from pg_policies
--   where schemaname in ('public','storage') and (qual ilike '%@%' or with_check ilike '%@%') order by 1,2;
-- (د) الأدمن: المفروض صفك إنت بس
--   select * from public.hz_admins;
-- (هـ) عدّاد الصفقات المجانية: جرّب بحساب مورد قبل وبعد قبول صفقة، لازم remaining ينقص ويزيد used
--   select public.hzq_quota();
