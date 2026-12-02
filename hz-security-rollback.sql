-- ============================================================================
-- hz-security-rollback.sql — تراجع عن hz-security-hardening-v2.sql (لو حاجة وقفت)
-- ما اتجرّبش (الطبّق بس اتختبر الأصل). شغّله في SQL Editor. آمن لو اتشغّل أكتر من مرة.
-- مش بيرجّع: حدود الحجم (NOT VALID) ولا جدول hz_rate_log/hz_sec_run_log (بيفضلوا من غير تأثير).
-- ============================================================================
-- 1) شيل كل سياسات hzsec_* (السياسات الأصلية بتفضل زي ما هي)
do $$ declare r record; begin
  for r in select schemaname, tablename, policyname from pg_policies where policyname like 'hzsec\_%' loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- 2) شيل غلاف الدوال ورجّع الأصلية بأسمائها
do $$ declare r record; base text; ident text; begin
  for r in select p.oid, p.proname, pg_get_function_identity_arguments(p.oid) as a from pg_proc p join pg_namespace n on n.oid=p.pronamespace
           where n.nspname='public' and p.proname like '%\_\_impl' and p.proname <> 'hz__try' loop
    base := left(r.proname, length(r.proname) - 6);
    begin
      execute format('drop function public.%I(%s)', base, r.a);
      execute format('alter function public.%I(%s) rename to %I', r.proname, r.a, base);
      execute format('grant execute on function public.%I(%s) to authenticated', base, r.a);
    exception when others then raise notice 'rollback skipped %: %', r.proname, sqlerrm; end;
  end loop;
end $$;

-- 3) تريجرات الـrate-limit وقفل الأعمدة
do $$ declare r record; begin
  for r in select event_object_table t from information_schema.triggers where trigger_schema='public' and trigger_name='hz_sec_rl' group by 1 loop
    execute format('drop trigger if exists hz_sec_rl on public.%I', r.t);
  end loop;
end $$;
drop trigger if exists hz_sec_lock_profiles on public.hz_profiles;

-- 4) رجّع قراءة الأعمدة كلها في طلبات الأسعار (ده بيرجّع تسريب التليفونات للموردين المطابقين!)
grant select on public.hz_quote_requests to authenticated;
drop view if exists public.hz_quote_contacts;
