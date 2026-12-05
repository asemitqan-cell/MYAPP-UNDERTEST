-- Horizon: موردين بيضيفهم المالك بنفسه (اسم + رقم واتساب، من غير إيميل ولا حساب).
-- شغّل الملف ده مرة واحدة في Supabase > SQL Editor. آمن لو اتعمل أكتر من مرة.
-- بعد كده: لوحة الإدارة > «الموردين (بدون حساب)» بتقرا وتكتب في الجدول ده.
-- الجدول مقفول تمامًا على الجمهور: المالك بس (اللي في hz_admins) هو اللي يقدر يقراه أو يعدّل فيه.

create table if not exists public.hz_suppliers(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  whatsapp text not null,
  section text,
  area text,
  notes text,
  status text not null default 'active',          -- active | archived
  linked_user_id uuid references auth.users(id) on delete set null,  -- لو عمل حساب بعدين
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hz_suppliers_owner_idx on public.hz_suppliers(owner_id, created_at desc);

alter table public.hz_suppliers enable row level security;

drop policy if exists hz_suppliers_owner on public.hz_suppliers;
create policy hz_suppliers_owner on public.hz_suppliers
  for all to authenticated
  using (exists (select 1 from public.hz_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.hz_admins a where a.user_id = auth.uid()));

revoke all on public.hz_suppliers from anon;
grant select, insert, update, delete on public.hz_suppliers to authenticated;

notify pgrst, 'reload schema';
