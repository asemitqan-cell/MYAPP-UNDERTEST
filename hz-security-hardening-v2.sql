-- ============================================================================
-- Horizon / FENVAR — Security Hardening v2.1  (اتطبّق واتختبر على مشروع FENVAR الحقيقي)
-- تعديلات v2.1 عن v2: (أ) شيلت سياسات كانت بتضعّف الموجود (leads/marketplace/area/reports/providers insert)
--   (ب) صلّحت باج current_user اللي كان بيعطّل الـrate-limit وقفل الأعمدة (ج) الـbuckets ماعادتش بتضيّق اللي شغّال
--   (د) رفع حذف الملفات للـStorage API (السيرفر ممنوع يمسح من storage.objects) (هـ) سجل SKIPPED في جدول hz_sec_run_log (و) صلّحت باج hz__wrap_rpc (to_regprocedure كان بياخد أسماء معاملات)
-- آمن لو اتشغّل تاني (idempotent). كل خطوة محتمل تفشل بتتخطّى وبتطبع NOTICE بدل ما توقّف الباقي.
-- بعد التشغيل: select * from public.hz_sec_run_log order by at desc;  (أو تبويب Messages: كلمة SKIPPED)
--
-- المحتوى:
--  0) أدوات مساعدة            5) الـViews + حجب أرقام طلبات الأسعار
--  1) الأدمن (جدول hz_admins)   6) Storage (buckets + سياسات)
--  2) تفعيل RLS + شيل أي سياسة  7) Rate limit + حدود الحجم
--     مفتوحة (using true)         8) حذف الحساب (قانون 151/2020)
--  3) سياسات "صفوفي أنا بس"    9) فحوصات بعد التنفيذ (Queries)
--  4) دوال الفلوس/الأدمن
-- ============================================================================

-- ---------------------------------------------------------------- 0) helpers
create table if not exists public.hz_sec_run_log(at timestamptz not null default now(), msg text not null);
alter table public.hz_sec_run_log enable row level security;
revoke all on public.hz_sec_run_log from public, anon, authenticated;

create or replace function public.hz__try(p_sql text) returns void
language plpgsql as $$
begin
  execute p_sql;
exception when others then
  raise notice 'SKIPPED: % -- %', left(regexp_replace(p_sql, '\s+', ' ', 'g'), 140), sqlerrm;
  insert into public.hz_sec_run_log(msg) values ('SKIPPED: ' || left(regexp_replace(p_sql, '\s+', ' ', 'g'), 140) || ' -- ' || sqlerrm);
end $$;

revoke all on function public.hz__try(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- 1) admin
create table if not exists public.hz_admins(
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.hz_admins enable row level security;
select public.hz__try($q$ drop policy if exists hzsec_admins_own on public.hz_admins $q$);
select public.hz__try($q$ create policy hzsec_admins_own on public.hz_admins for select to authenticated using (user_id = auth.uid()) $q$);
revoke insert, update, delete on public.hz_admins from anon, authenticated;

create or replace function public.hz_sec_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (select 1 from public.hz_admins a where a.user_id = auth.uid())
$$;

create or replace function public.hz_sec_assert_admin() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.hz_sec_is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
end $$;

create or replace function public.hz_sec_assert_provider() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from public.hz_providers p where p.user_id = auth.uid()) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
end $$;

revoke all on function public.hz_sec_is_admin(), public.hz_sec_assert_admin(), public.hz_sec_assert_provider() from public, anon;
grant execute on function public.hz_sec_is_admin(), public.hz_sec_assert_admin(), public.hz_sec_assert_provider() to authenticated;

-- ---------------------------------------------------------------- 4) money / admin RPCs
-- بنغلّف كل دالة: الأصلية بتتسمّى <اسم>__impl (مقفولة تمامًا)، والاسم القديم بيبقى غلاف بيتأكد من الصلاحية الأول.
-- الغلاف مش بيغيّر شكل الدالة (نفس المدخلات والمخرجات) فالتطبيق مش بيتأثر.
create or replace function public.hz__wrap_rpc(p_name text, p_guard text) returns void
language plpgsql as $$
declare r record; n int; i int; call_args text := ''; impl text := p_name || '__impl';
begin
  for r in
    select p.oid, p.pronargs,
           coalesce((select string_agg(format_type(t, null), ',') from unnest(string_to_array(p.proargtypes::text, ' ')::oid[]) t), '') as a_types,
           pg_get_function_arguments(p.oid)          as a_full,
           pg_get_function_identity_arguments(p.oid) as a_id,
           pg_get_function_result(p.oid)             as res
    from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
    where ns.nspname = 'public' and p.proname = p_name and p.prokind = 'f'
  loop
    if to_regprocedure(format('public.%I(%s)', impl, r.a_types)) is null then
      begin
        execute format('alter function public.%I(%s) rename to %I', p_name, r.a_id, impl);
        call_args := '';
        for i in 1 .. r.pronargs loop
          call_args := call_args || case when i > 1 then ',' else '' end || '$' || i;
        end loop;
        execute format(
          'create function public.%I(%s) returns %s language sql volatile security definer set search_path = public as $f$ select public.%I(); select * from public.%I(%s) $f$',
          p_name, r.a_full, r.res, p_guard, impl, call_args);
      exception when others then
        raise notice 'SKIPPED wrap %(%): %', p_name, r.a_id, sqlerrm;
        insert into public.hz_sec_run_log(msg) values ('SKIPPED wrap ' || p_name || '(' || r.a_id || '): ' || sqlerrm);
        continue;
      end;
    end if;
    execute format('revoke all on function public.%I(%s) from public, anon, authenticated', impl, r.a_id);
    execute format('revoke all on function public.%I(%s) from public, anon', p_name, r.a_id);
    execute format('grant execute on function public.%I(%s) to authenticated', p_name, r.a_id);
  end loop;
end $$;

revoke all on function public.hz__wrap_rpc(text, text) from public, anon, authenticated;

-- الأدمن بس:
select public.hz__wrap_rpc(f, 'hz_sec_assert_admin') from unnest(array[
  'hzq_set_plan','hzq_set_commission','hzq_mark_commission','hzq_revenue',
  'hzq_resolve_dispute','hzq_stats','hzq_provider_plans','hzq_provider_commissions'
]) as f;
-- المورد (بتعدّل أسعاره هو بس، مش أسعار غيره — لازم دالتك الأصلية تشتغل على auth.uid()؛ راجع Query رقم 3 تحت):
select public.hz__wrap_rpc('hz_bulk_adjust_prices', 'hz_sec_assert_provider');

-- ---------------------------------------------------------------- 2) RLS on + شيل السياسات المفتوحة
do $$
declare t text;
begin
  foreach t in array array[
    'hz_profiles','hz_private_contacts','hz_messages','hz_conversations','hz_message_reactions',
    'hz_quote_requests','hz_quote_attachments','hzq_deals','hzq_offers','hzq_disputes',
    'hz_tg_links','hz_push_subs','hz_providers','hz_notifications','hz_feedback','hz_reports',
    'hz_comments','hz_reactions','hz_listings','hz_price_items','hz_settings','hz_staff','hz_staff_log',
    'hz_admins','hz_site_edits','hz_sec_vis','hz_jobs','hz_area_q','hz_area_a','hz_ratings'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
    end if;
  end loop;
end $$;

-- أي سياسة بقراءة مفتوحة للكل (using true) على جداول خاصة بتتشال. السياسات اللي ليها شرط حقيقي بتفضل زي ما هي.
do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename = any (array[
        'hz_profiles','hz_private_contacts','hz_messages','hz_conversations','hz_message_reactions',
        'hz_quote_requests','hz_quote_attachments','hzq_deals','hzq_offers','hzq_disputes',
        'hz_tg_links','hz_push_subs','hz_providers','hz_notifications','hz_feedback','hz_reports',
        'hz_price_items','hz_staff','hz_staff_log','hz_admins'])
      and cmd in ('SELECT','ALL','UPDATE','DELETE')
      and regexp_replace(coalesce(qual,''), '[\s()]', '', 'g') in ('true','')
      and policyname not like 'hzsec\_%'
  loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
    raise notice 'DROPPED open policy: %.% (%)', r.tablename, r.policyname, 'using true';
  end loop;
end $$;
-- hz_settings: امسح سياسة "قراءة الكل" (فيه سياسات أضيق منها في hz-ai-security.sql)
select public.hz__try($q$ drop policy if exists "hz_settings read" on public.hz_settings $q$);
-- سياسات قديمة معروفة إنها مفتوحة:
select public.hz__try($q$ drop policy if exists "providers readable" on public.hz_providers $q$);
select public.hz__try($q$ drop policy if exists "profiles readable"  on public.hz_profiles  $q$);

-- ---------------------------------------------------------------- 3) سياسات "صفوفي أنا بس" (إضافية، أسماؤها hzsec_*)
-- ملحوظة: السياسات في Postgres بتتجمّع بـ OR، فإضافة دي مش بتكسر اللي شغّال.

-- hz_profiles
select public.hz__try($q$ drop policy if exists hzsec_prof_sel on public.hz_profiles $q$);
select public.hz__try($q$ create policy hzsec_prof_sel on public.hz_profiles for select to authenticated using (id = auth.uid() or public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_prof_ins on public.hz_profiles $q$);
select public.hz__try($q$ create policy hzsec_prof_ins on public.hz_profiles for insert to authenticated with check (id = auth.uid() and role = any (array['client','provider'])) $q$);
select public.hz__try($q$ drop policy if exists hzsec_prof_upd on public.hz_profiles $q$);
select public.hz__try($q$ create policy hzsec_prof_upd on public.hz_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = any (array['client','provider'])) $q$);

-- hz_providers (المورد يشوف ويعدّل صفّه، والأدمن كله؛ الاعتماد/verified بتتحمي بتريجر hz_providers_lock_review_cols)
select public.hz__try($q$ drop policy if exists hzsec_prov_sel on public.hz_providers $q$);
select public.hz__try($q$ create policy hzsec_prov_sel on public.hz_providers for select to authenticated using (user_id = auth.uid() or public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_prov_ins on public.hz_providers $q$);
select public.hz__try($q$ create policy hzsec_prov_ins on public.hz_providers for insert to authenticated with check (user_id = auth.uid() and coalesce(verified,false) = false and coalesce(status,'pending') = 'pending') $q$);
select public.hz__try($q$ drop policy if exists hzsec_prov_upd on public.hz_providers $q$);
select public.hz__try($q$ create policy hzsec_prov_upd on public.hz_providers for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_prov_adm on public.hz_providers $q$);
select public.hz__try($q$ create policy hzsec_prov_adm on public.hz_providers for all to authenticated using (public.hz_sec_is_admin()) with check (public.hz_sec_is_admin()) $q$);

-- المحادثات والرسائل: المشاركين بس + الأدمن
select public.hz__try($q$ drop policy if exists hzsec_conv_sel on public.hz_conversations $q$);
select public.hz__try($q$ create policy hzsec_conv_sel on public.hz_conversations for select to authenticated using (buyer_id = auth.uid() or seller_id = auth.uid() or public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_conv_ins on public.hz_conversations $q$);
select public.hz__try($q$ create policy hzsec_conv_ins on public.hz_conversations for insert to authenticated with check (buyer_id = auth.uid() and seller_id <> auth.uid()) $q$);
-- (مفيش UPDATE على المحادثات من العميل: التريجر hz_touch_conversation هو اللي بيحدّثها)

select public.hz__try($q$ drop policy if exists hzsec_msg_sel on public.hz_messages $q$);
select public.hz__try($q$ create policy hzsec_msg_sel on public.hz_messages for select to authenticated using (
  exists (select 1 from public.hz_conversations c where c.id = conversation_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid()))
  or public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_msg_ins on public.hz_messages $q$);
select public.hz__try($q$ create policy hzsec_msg_ins on public.hz_messages for insert to authenticated with check (
  sender_id = auth.uid()
  and exists (select 1 from public.hz_conversations c where c.id = conversation_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid()))) $q$);

select public.hz__try($q$ drop policy if exists hzsec_mrx_sel on public.hz_message_reactions $q$);
select public.hz__try($q$ create policy hzsec_mrx_sel on public.hz_message_reactions for select to authenticated using (
  exists (select 1 from public.hz_messages m join public.hz_conversations c on c.id = m.conversation_id
          where m.id = message_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid()))) $q$);
select public.hz__try($q$ drop policy if exists hzsec_mrx_wr on public.hz_message_reactions $q$);
select public.hz__try($q$ create policy hzsec_mrx_wr on public.hz_message_reactions for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.hz_messages m join public.hz_conversations c on c.id = m.conversation_id
          where m.id = message_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid()))) $q$);

-- اشتراكات الإشعارات: كل واحد صفوفه بس (محدّش يقرأ endpoint/keys بتاعة غيره)
select public.hz__try($q$ drop policy if exists hzsec_push_own on public.hz_push_subs $q$);
select public.hz__try($q$ create policy hzsec_push_own on public.hz_push_subs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid()) $q$);

-- الإشعارات وروابط تليجرام (الإشعارات بتتكتب من تريجرات security definer بس)
select public.hz__try($q$ drop policy if exists hzsec_notif_sel on public.hz_notifications $q$);
select public.hz__try($q$ create policy hzsec_notif_sel on public.hz_notifications for select to authenticated using (user_id = auth.uid()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_notif_upd on public.hz_notifications $q$);
select public.hz__try($q$ create policy hzsec_notif_upd on public.hz_notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid()) $q$);
select public.hz__try($q$ revoke insert on public.hz_notifications from anon, authenticated $q$);
select public.hz__try($q$ drop policy if exists hzsec_tg_sel on public.hz_tg_links $q$);
select public.hz__try($q$ create policy hzsec_tg_sel on public.hz_tg_links for select to authenticated using (user_id = auth.uid()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_tg_del on public.hz_tg_links $q$);
select public.hz__try($q$ create policy hzsec_tg_del on public.hz_tg_links for delete to authenticated using (user_id = auth.uid()) $q$);
select public.hz__try($q$ revoke insert, update on public.hz_tg_links from anon, authenticated $q$);

-- الشكاوى والبلاغات: أي حد يبعت، الأدمن بس يقرا
select public.hz__try($q$ drop policy if exists hzsec_fb_ins on public.hz_feedback $q$);
select public.hz__try($q$ create policy hzsec_fb_ins on public.hz_feedback for insert to authenticated with check (user_id = auth.uid()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_fb_sel on public.hz_feedback $q$);
select public.hz__try($q$ create policy hzsec_fb_sel on public.hz_feedback for select to authenticated using (public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_rep_ins on public.hz_reports $q$);
select public.hz__try($q$ create policy hzsec_rep_ins on public.hz_reports for insert to anon, authenticated with check (length(message) <= 2000) $q$);
select public.hz__try($q$ drop policy if exists hzsec_rep_sel on public.hz_reports $q$);
select public.hz__try($q$ create policy hzsec_rep_sel on public.hz_reports for select to authenticated using (public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_rep_del on public.hz_reports $q$);
select public.hz__try($q$ create policy hzsec_rep_del on public.hz_reports for delete to authenticated using (public.hz_sec_is_admin()) $q$);

-- طلبات الأسعار: العميل صفوفه، المورد المختار، الأدمن (سياسة "المورد المطابق" بتاعة hz-invest.sql بتفضل زي ما هي)
select public.hz__try($q$ drop policy if exists hzsec_qr_sel on public.hz_quote_requests $q$);
select public.hz__try($q$ create policy hzsec_qr_sel on public.hz_quote_requests for select to authenticated using (user_id = auth.uid() or chosen_provider = auth.uid() or public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_qr_ins on public.hz_quote_requests $q$);
select public.hz__try($q$ create policy hzsec_qr_ins on public.hz_quote_requests for insert to authenticated with check (user_id = auth.uid()) $q$);

-- مرفقات طلبات الأسعار
select public.hz__try($q$ drop policy if exists hzsec_qa_sel on public.hz_quote_attachments $q$);
select public.hz__try($q$ create policy hzsec_qa_sel on public.hz_quote_attachments for select to authenticated using (
  user_id = auth.uid() or public.hz_sec_is_admin()
  or exists (select 1 from public.hz_quote_requests r where r.id = request_id and r.chosen_provider = auth.uid())) $q$);
select public.hz__try($q$ drop policy if exists hzsec_qa_ins on public.hz_quote_attachments $q$);
select public.hz__try($q$ create policy hzsec_qa_ins on public.hz_quote_attachments for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.hz_quote_requests r where r.id = request_id and r.user_id = auth.uid())) $q$);

-- الصفقات والعروض والنزاعات: قراءة للأطراف بس. الكتابة كلها من دوال (RPC) security definer — مفيش كتابة مباشرة.
select public.hz__try($q$ drop policy if exists hzsec_deals_sel on public.hzq_deals $q$);
select public.hz__try($q$ create policy hzsec_deals_sel on public.hzq_deals for select to authenticated using (customer_id = auth.uid() or provider_id = auth.uid() or public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_disp_sel on public.hzq_disputes $q$);
select public.hz__try($q$ create policy hzsec_disp_sel on public.hzq_disputes for select to authenticated using (
  public.hz_sec_is_admin() or exists (select 1 from public.hzq_deals d where d.id = deal_id and (d.customer_id = auth.uid() or d.provider_id = auth.uid()))) $q$);
select public.hz__try($q$ revoke insert, update, delete on public.hzq_deals, public.hzq_offers, public.hzq_disputes from anon, authenticated $q$);

-- أسعار المورد: المورد يدير بنوده، والكل (المسجّل) يقرا الفعّال
select public.hz__try($q$ drop policy if exists hzsec_pi_own on public.hz_price_items $q$);
select public.hz__try($q$ create policy hzsec_pi_own on public.hz_price_items for all to authenticated using (provider_id = auth.uid()) with check (provider_id = auth.uid()) $q$);

-- محتوى عام: قراءة للكل، الكتابة للأدمن بس
select public.hz__try($q$ drop policy if exists hzsec_edits_sel on public.hz_site_edits $q$);
select public.hz__try($q$ create policy hzsec_edits_sel on public.hz_site_edits for select to anon, authenticated using (true) $q$);
select public.hz__try($q$ drop policy if exists hzsec_edits_wr on public.hz_site_edits $q$);
select public.hz__try($q$ create policy hzsec_edits_wr on public.hz_site_edits for all to authenticated using (public.hz_sec_is_admin()) with check (public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_vis_sel on public.hz_sec_vis $q$);
select public.hz__try($q$ create policy hzsec_vis_sel on public.hz_sec_vis for select to anon, authenticated using (true) $q$);
select public.hz__try($q$ drop policy if exists hzsec_vis_wr on public.hz_sec_vis $q$);
select public.hz__try($q$ create policy hzsec_vis_wr on public.hz_sec_vis for all to authenticated using (public.hz_sec_is_admin()) with check (public.hz_sec_is_admin()) $q$);

-- مجتمع (جيران/وظائف): القراءة للكل، الإضافة للمسجّلين (محدودة بالـrate limit تحت)، الحذف للأدمن
select public.hz__try($q$ drop policy if exists hzsec_aq_sel on public.hz_area_q $q$);
select public.hz__try($q$ create policy hzsec_aq_sel on public.hz_area_q for select to anon, authenticated using (true) $q$);
select public.hz__try($q$ drop policy if exists hzsec_aq_ins on public.hz_area_q $q$);
select public.hz__try($q$ create policy hzsec_aq_ins on public.hz_area_q for insert to authenticated with check (user_id = auth.uid()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_aq_del on public.hz_area_q $q$);
select public.hz__try($q$ create policy hzsec_aq_del on public.hz_area_q for delete to authenticated using (public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_aa_sel on public.hz_area_a $q$);
select public.hz__try($q$ create policy hzsec_aa_sel on public.hz_area_a for select to anon, authenticated using (true) $q$);
select public.hz__try($q$ drop policy if exists hzsec_aa_ins on public.hz_area_a $q$);
select public.hz__try($q$ create policy hzsec_aa_ins on public.hz_area_a for insert to authenticated with check (user_id = auth.uid()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_aa_del on public.hz_area_a $q$);
select public.hz__try($q$ create policy hzsec_aa_del on public.hz_area_a for delete to authenticated using (public.hz_sec_is_admin()) $q$);
select public.hz__try($q$ drop policy if exists hzsec_jobs_sel on public.hz_jobs $q$);
select public.hz__try($q$ create policy hzsec_jobs_sel on public.hz_jobs for select to anon, authenticated using (true) $q$);
select public.hz__try($q$ drop policy if exists hzsec_jobs_wr on public.hz_jobs $q$);
select public.hz__try($q$ create policy hzsec_jobs_wr on public.hz_jobs for all to authenticated using (public.hz_sec_is_admin()) with check (public.hz_sec_is_admin()) $q$);

-- (leads / marketplace_*: جداول الـERP وليها سياسات company-scoped — ماتلمسوش من هنا)

-- حماية أعمدة حساسة في hz_profiles من التعديل الذاتي (لو موجودة): role / is_admin / verified / plan ...
create or replace function public.hz_sec_lock_cols() returns trigger
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  -- ملحوظة: الدالة security definer فـ current_user دايمًا postgres؛ بنعتمد على JWT: من غير سياق طلب (SQL مباشر) أو service_role أو أدمن = مسموح
  if coalesce(nullif(current_setting('request.jwt.claims', true), ''), '') = '' or coalesce(auth.role(), '') = 'service_role' or public.hz_sec_is_admin() then
    return new;
  end if;
  foreach c in array tg_argv loop
    if (to_jsonb(new) -> c) is distinct from (to_jsonb(old) -> c) then
      raise exception 'column % is read-only', c using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.hz_sec_lock_cols() from public, anon, authenticated;
select public.hz__try($q$ drop trigger if exists hz_sec_lock_profiles on public.hz_profiles $q$);
select public.hz__try($q$ create trigger hz_sec_lock_profiles before update on public.hz_profiles
  for each row execute function public.hz_sec_lock_cols('role','is_admin','is_owner','verified','plan','paid_until','status') $q$);

-- ---------------------------------------------------------------- 5) أرقام التليفونات في طلبات الأسعار
-- (أي مورد مطابق كان يقدر يعمل select * ويشوف contact_phone — دلوقتي العمود مقفول، ومتاح للأدمن بس من View)
select public.hz__try($q$ create or replace view public.hz_quote_contacts as
  select id, contact_name, contact_phone from public.hz_quote_requests
  where public.hz_sec_is_admin() $q$);
select public.hz__try($q$ alter view public.hz_quote_contacts set (security_invoker = false) $q$);
select public.hz__try($q$ revoke all on public.hz_quote_contacts from public, anon $q$);
select public.hz__try($q$ grant select on public.hz_quote_contacts to authenticated $q$);
do $$
declare cols text;
begin
  if to_regclass('public.hz_quote_requests') is null then return; end if;
  select string_agg(quote_ident(column_name), ',') into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'hz_quote_requests'
    and column_name not in ('contact_phone','contact_name');
  if cols is null then return; end if;
  execute 'revoke select on public.hz_quote_requests from anon, authenticated';
  execute 'grant select (' || cols || ') on public.hz_quote_requests to authenticated';
exception when others then
  raise notice 'SKIPPED quote contact column lock: %', sqlerrm;
end $$;

-- ---------------------------------------------------------------- 6) Storage
select public.hz__try($q$ insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listings','listings', true, 15728640, array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
  on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types $q$);
select public.hz__try($q$ insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('provider-docs','provider-docs', false, 10485760, array['image/jpeg','image/png','image/webp','application/pdf'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types $q$);
select public.hz__try($q$ insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('hz-media','hz-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
  on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types $q$);
select public.hz__try($q$ insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('hz-quote-attachments','hz-quote-attachments', false, 20971520,
   array['image/jpeg','image/png','image/webp','image/gif','application/pdf','text/plain','audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types $q$);

-- شيل السياسات القديمة الأوسع، وحط المظبوطة (المسار لازم يبدأ بـ uid بتاع صاحب الملف)
do $$
declare r record;
begin
  for r in select policyname from pg_policies where schemaname = 'storage' and tablename = 'objects'
     and policyname in ('pd_ins','pd_sel','pd_upd','pd_del','hz_pdocs_ins','hz_pdocs_sel','listing photos upload','listing photos delete')
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

select public.hz__try($q$ drop policy if exists hzsec_st_list_ins on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_list_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'listings' and (storage.foldername(name))[1] = auth.uid()::text) $q$);
select public.hz__try($q$ drop policy if exists hzsec_st_list_sel on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_list_sel on storage.objects for select to authenticated
  using (bucket_id = 'listings' and ((storage.foldername(name))[1] = auth.uid()::text or public.hz_sec_is_admin())) $q$);
select public.hz__try($q$ drop policy if exists hzsec_st_list_upd on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_list_upd on storage.objects for update to authenticated
  using (bucket_id = 'listings' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'listings' and (storage.foldername(name))[1] = auth.uid()::text) $q$);
select public.hz__try($q$ drop policy if exists hzsec_st_list_del on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_list_del on storage.objects for delete to authenticated
  using (bucket_id = 'listings' and ((storage.foldername(name))[1] = auth.uid()::text or public.hz_sec_is_admin())) $q$);

select public.hz__try($q$ drop policy if exists hzsec_st_docs_ins on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_docs_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'provider-docs' and (storage.foldername(name))[1] = auth.uid()::text) $q$);
select public.hz__try($q$ drop policy if exists hzsec_st_docs_sel on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_docs_sel on storage.objects for select to authenticated
  using (bucket_id = 'provider-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.hz_sec_is_admin())) $q$);
select public.hz__try($q$ drop policy if exists hzsec_st_docs_del on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_docs_del on storage.objects for delete to authenticated
  using (bucket_id = 'provider-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.hz_sec_is_admin())) $q$);

select public.hz__try($q$ drop policy if exists hzsec_st_media_wr on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_media_wr on storage.objects for all to authenticated
  using (bucket_id = 'hz-media' and public.hz_sec_is_admin()) with check (bucket_id = 'hz-media' and public.hz_sec_is_admin()) $q$);

select public.hz__try($q$ drop policy if exists hzsec_st_qa_ins on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_qa_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'hz-quote-attachments' and (storage.foldername(name))[1] = auth.uid()::text) $q$);
select public.hz__try($q$ drop policy if exists hzsec_st_qa_sel on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_qa_sel on storage.objects for select to authenticated using (
  bucket_id = 'hz-quote-attachments' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.hz_sec_is_admin()
    or exists (select 1 from public.hz_quote_requests r
               where r.id::text = (storage.foldername(name))[2] and r.chosen_provider = auth.uid()))) $q$);

select public.hz__try($q$ drop policy if exists hzsec_st_qa_del on storage.objects $q$);
select public.hz__try($q$ create policy hzsec_st_qa_del on storage.objects for delete to authenticated
  using (bucket_id = 'hz-quote-attachments' and ((storage.foldername(name))[1] = auth.uid()::text or public.hz_sec_is_admin())) $q$);

-- ---------------------------------------------------------------- 7) Rate limit + حدود الحجم
create table if not exists public.hz_rate_log(
  uid uuid not null,
  bucket text not null,
  at timestamptz not null default now()
);
create index if not exists hz_rate_log_idx on public.hz_rate_log (uid, bucket, at desc);
alter table public.hz_rate_log enable row level security;
revoke all on public.hz_rate_log from public, anon, authenticated;

create or replace function public.hz_sec_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare mx int := tg_argv[0]::int; win int := tg_argv[1]::int;
        u uuid := auth.uid(); n int; ip text;
begin
  -- من غير سياق طلب (SQL مباشر/ميجريشن) أو service_role: من غير حد
  if coalesce(nullif(current_setting('request.jwt.claims', true), ''), '') = '' or coalesce(auth.role(), '') = 'service_role' then return new; end if;
  if u is null then  -- زائر غير مسجّل: المفتاح هو الـIP (مش سقف مشترك للكل)
    begin ip := split_part(coalesce(current_setting('request.headers', true)::jsonb ->> 'x-forwarded-for', ''), ',', 1); exception when others then ip := ''; end;
    u := md5('ip:' || trim(coalesce(ip, '')))::uuid;
  end if;
  if random() < 0.02 then delete from public.hz_rate_log where at < now() - interval '1 day'; end if;
  select count(*) into n from public.hz_rate_log
   where uid = u and bucket = tg_table_name and at > now() - make_interval(secs => win);
  if n >= mx then
    raise exception 'rate limit exceeded' using errcode = 'P0001', hint = 'حاول بعد شوية';
  end if;
  insert into public.hz_rate_log(uid, bucket) values (u, tg_table_name);
  return new;
end $$;
revoke all on function public.hz_sec_rate_limit() from public, anon, authenticated;

-- (الجدول، الحد الأقصى، النافذة بالثواني)
do $$
declare x record;
begin
  for x in select * from (values
    ('hz_messages',30,60), ('hz_comments',20,60), ('hz_reactions',60,60), ('hz_message_reactions',60,60),
    ('hz_quote_requests',8,3600), ('hz_quote_attachments',40,3600), ('hz_reports',5,3600), ('hz_feedback',5,3600),
    ('hz_area_q',5,3600), ('hz_area_a',10,3600), ('hz_listings',30,3600)
  ) as v(t, mx, win)
  loop
    if to_regclass('public.' || x.t) is not null then
      execute format('drop trigger if exists hz_sec_rl on public.%I', x.t);
      execute format('create trigger hz_sec_rl before insert on public.%I for each row execute function public.hz_sec_rate_limit(%L, %L)', x.t, x.mx, x.win);
    end if;
  end loop;
end $$;

-- حدود الحجم (NOT VALID = بتتطبّق على الجديد بس ومش بتكسر القديم)
select public.hz__try($q$ alter table public.hz_messages add constraint hzsec_len_msg check (char_length(body) <= 2000) not valid $q$);
select public.hz__try($q$ alter table public.hz_comments add constraint hzsec_len_cm check (char_length(body) <= 1000) not valid $q$);
select public.hz__try($q$ alter table public.hz_reports add constraint hzsec_len_rep check (char_length(message) <= 2000 and char_length(coalesce(contact,'')) <= 200) not valid $q$);
select public.hz__try($q$ alter table public.hz_feedback add constraint hzsec_len_fb check (char_length(body) <= 4000) not valid $q$);
select public.hz__try($q$ alter table public.hz_area_q add constraint hzsec_len_aq check (char_length(question) <= 500) not valid $q$);
select public.hz__try($q$ alter table public.hz_area_a add constraint hzsec_len_aa check (char_length(answer) <= 1000) not valid $q$);
select public.hz__try($q$ alter table public.hz_quote_requests add constraint hzsec_len_qr check (pg_column_size(lines) <= 20000 and char_length(coalesce(custom,'')) <= 2000) not valid $q$);
select public.hz__try($q$ alter table public.hz_listings add constraint hzsec_len_ls check (char_length(title) <= 200 and char_length(coalesce(description,'')) <= 5000) not valid $q$);

-- ---------------------------------------------------------------- 8) حذف الحساب والبيانات (قانون 151/2020)
-- بيمسح بيانات الشخص الشخصية، وبيسيب سجلّات الصفقات/العمولات (التزام محاسبي) من غير أي بيانات تعريف.
create or replace function public.hz_delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if exists (select 1 from public.hz_admins where user_id = me) then
    raise exception 'owner account cannot be self-deleted' using errcode = '42501';
  end if;

  perform public.hz__try(format('delete from public.hz_private_contacts where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_push_subs where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_tg_links where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_notifications where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_message_reactions where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_messages where sender_id = %L', me));
  perform public.hz__try(format('delete from public.hz_conversations where buyer_id = %L or seller_id = %L', me, me));
  perform public.hz__try(format('delete from public.hz_comments where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_reactions where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_price_items where provider_id = %L', me));
  perform public.hz__try(format('delete from public.hz_quote_attachments where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_listings where owner = %L', me));
  perform public.hz__try(format('delete from public.hz_providers where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_public_providers where user_id = %L', me));
  perform public.hz__try(format('delete from public.hz_public_profiles where id = %L', me));
  perform public.hz__try(format('delete from public.hz_profiles where id = %L', me));
  perform public.hz__try(format('delete from public.hz_feedback where user_id = %L', me));
  -- ملفات الـStorage: Supabase بيمنع الحذف المباشر من storage.objects، فالواجهة (hzDeleteAccount) بتمسحها بالـStorage API قبل استدعاء الدالة دي.

  begin
    delete from auth.users where id = me;
  exception when others then
    -- لو فيه سجلات مالية لسه رابطاها بالمستخدم: نخفي هويته بدل ما نكسر السجل
    update auth.users set email = 'deleted+' || me::text || '@deleted.invalid', phone = null,
           encrypted_password = '', raw_user_meta_data = '{}'::jsonb, raw_app_meta_data = '{}'::jsonb,
           banned_until = 'infinity' where id = me;
  end;
end $$;
revoke all on function public.hz_delete_my_account() from public, anon;
grant execute on function public.hz_delete_my_account() to authenticated;

-- ---------------------------------------------------------------- منع anon من الدوال الحساسة
select public.hz__try($q$ revoke execute on function public.hzq_contact(uuid) from public, anon $q$);
select public.hz__try($q$ revoke execute on function public.hz_tg_link_token() from public, anon $q$);
select public.hz__try($q$ revoke execute on function public.hzq_quota(uuid) from public, anon $q$);

-- ملحوظة: hz__try و hz__wrap_rpc دوال داخلية مقفولة على العملاء (بتتنفّذ من جوّه دوال السيرفر بس) — متمسحهمش.
-- لتغليف دالة جديدة بعد كده: select public.hz__wrap_rpc('اسم_الدالة','hz_sec_assert_admin');

-- ============================================================================
-- 9) فحوصات بعد التنفيذ — شغّل كل Query لوحده وراجع النتيجة
-- ============================================================================
-- (1) جداول RLS مقفول عليها؟ المفروض كلها rls_on = true:
--   select c.relname, c.relrowsecurity as rls_on from pg_class c join pg_namespace n on n.oid=c.relnamespace
--   where n.nspname='public' and c.relkind='r' order by c.relrowsecurity, c.relname;
-- (2) فيه سياسة قراءة مفتوحة (using true) على جدول خاص؟ المفروض ما يرجعش حاجة غير جداول المحتوى العام:
--   select tablename, policyname, cmd from pg_policies where schemaname='public' and cmd in ('SELECT','ALL') and regexp_replace(coalesce(qual,''),'[\s()]','','g') in ('true','') order by 1,2;
-- (3) [اتفحصت على FENVAR: الدالة فعلًا بتعدّل where provider_id = auth.uid() بس] لو عايز تراجعها:
--   select pg_get_functiondef('public.hz_bulk_adjust_prices__impl(numeric)'::regprocedure);   -- (لو النوع integer/double غيّره)
-- (4) أي دوال security definer لسه anon يقدر ينفّذها (راجعها بعينك):
--   select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute') order by 1;
-- (5) سجل اللي اتخطّى (المفروض فاضي): select * from public.hz_sec_run_log order by at desc;
-- (6) الـbuckets:
--   select id, public, file_size_limit, allowed_mime_types from storage.buckets order by id;
-- ============================================================================
