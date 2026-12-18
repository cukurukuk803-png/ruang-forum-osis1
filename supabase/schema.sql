-- =====================================================================
-- OSIS Kota Mataram — skema Supabase (versi diperketat)
-- Jalankan di: Supabase > SQL Editor.
-- PERINGATAN: menghapus tabel lama bernama sama (data di dalamnya hilang).
-- Prasyarat di Authentication > Sign In / Providers:
--   aktifkan "Allow anonymous sign-ins" dan provider "Email" (untuk admin).
-- Setelah ini jalankan supabase/admin.sql untuk mendaftarkan admin.
-- =====================================================================
drop table if exists private_messages, conversations, message_owners, public_messages, gate_status, rate_events, admin_cred, admins, profiles cascade;
drop function if exists is_admin(), am_admin(), gate_ok(), rate_check(text,int,int), set_profile(text,text,boolean), send_public(text), my_conversation(), admin_login(text,text), admin_conversations(), begin_gate(), finish_gate(), pm_guard() cascade;

create table profiles(user_id uuid primary key references auth.users on delete cascade,
  name text not null check(char_length(name) between 2 and 40 and name !~ '[[:cntrl:]]'),
  cls  text not null check(char_length(cls) between 2 and 10 and cls ~* '^(VII|VIII|IX|7|8|9)[ .-]?[A-Za-z0-9]{1,4}$'),
  is_anon boolean not null default false);
create table admins(user_id uuid primary key references auth.users on delete cascade);
create table gate_status(user_id uuid primary key references auth.users on delete cascade,
  ok boolean not null default false, started_at timestamptz not null default now());
create table rate_events(id bigint generated always as identity primary key,
  user_id uuid not null, kind text not null, at timestamptz not null default now());
create index on rate_events(user_id, kind, at);

-- Pesan publik TIDAK menyimpan user_id (anti-bocor identitas via realtime). Pemilik di tabel terpisah.
create table public_messages(id bigint generated always as identity primary key,
  body text not null check(char_length(body) between 1 and 1000),
  author_name text not null, author_class text not null, is_anon boolean not null,
  created_at timestamptz not null default now());
create table message_owners(id bigint primary key references public_messages on delete cascade, user_id uuid not null);
create table conversations(id uuid primary key default gen_random_uuid(),
  student_id uuid unique not null references auth.users on delete cascade, created_at timestamptz not null default now());
create table private_messages(id bigint generated always as identity primary key,
  conv_id uuid not null references conversations on delete cascade, from_admin boolean not null default false,
  body text not null check(char_length(body) between 1 and 2000), created_at timestamptz not null default now());

-- ---------- fungsi bantu ----------
create function is_admin() returns boolean language sql security definer stable set search_path=public
as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create function am_admin() returns boolean language sql security definer stable set search_path=public
as $$ select is_admin() $$;
create function gate_ok() returns boolean language sql security definer stable set search_path=public
as $$ select coalesce((select ok from gate_status where user_id=auth.uid()), false) $$;

-- Pembatas laju per pengguna (internal; tidak bisa dipanggil dari klien).
create function rate_check(k text, lim int, win_s int) returns void language plpgsql security definer set search_path=public as $$
begin
  if (select count(*) from rate_events where user_id=auth.uid() and kind=k and at>now()-make_interval(secs=>win_s))>=lim then
    raise exception 'terlalu cepat';
  end if;
  insert into rate_events(user_id,kind) values(auth.uid(),k);
  if random()<0.02 then delete from rate_events where at<now()-interval '1 hour'; end if;
end $$;

-- ---------- RLS ----------
alter table profiles enable row level security; alter table admins enable row level security;
alter table gate_status enable row level security; alter table rate_events enable row level security;
alter table public_messages enable row level security; alter table message_owners enable row level security;
alter table conversations enable row level security; alter table private_messages enable row level security;

create policy p_own  on profiles        for select to authenticated using(user_id=auth.uid());
create policy g_own  on gate_status     for select to authenticated using(user_id=auth.uid());
create policy pm_read on public_messages for select to authenticated using(true);
create policy mo_own on message_owners  for select to authenticated using(user_id=auth.uid());
create policy c_read on conversations   for select to authenticated using(student_id=auth.uid() or is_admin());
create policy pr_read on private_messages for select to authenticated using(
  is_admin() or exists(select 1 from conversations c where c.id=conv_id and c.student_id=auth.uid()));
create policy pr_ins on private_messages for insert to authenticated with check(
  (from_admin=false and gate_ok() and exists(select 1 from conversations c where c.id=conv_id and c.student_id=auth.uid()))
  or (from_admin=true and is_admin()));

-- Batasi laju kiriman pesan privat siswa (20 pesan / menit).
create function pm_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not new.from_admin then perform rate_check('pm',20,60); end if;
  return new;
end $$;
create trigger pm_guard before insert on private_messages for each row execute function pm_guard();

-- ---------- RPC untuk klien ----------
create function set_profile(n text, c text, a boolean) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  perform rate_check('prof',10,60);
  insert into profiles values(auth.uid(), regexp_replace(trim(n),'\s+',' ','g'), upper(regexp_replace(trim(c),'\s+',' ','g')), coalesce(a,false))
  on conflict(user_id) do update set name=excluded.name, cls=excluded.cls, is_anon=excluded.is_anon;
end $$;

create function send_public(b text) returns bigint language plpgsql security definer set search_path=public as $$
declare p profiles; i bigint; t text := trim(b);
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  select * into p from profiles where user_id=auth.uid();
  if not found then raise exception 'profil belum diisi'; end if;
  if not gate_ok() then raise exception 'poster belum selesai'; end if;
  if char_length(t) not between 1 and 1000 then raise exception 'pesan tidak valid'; end if;
  perform rate_check('pub_s',4,10);
  perform rate_check('pub_m',40,300);
  insert into public_messages(body,author_name,author_class,is_anon)
    values(t, case when p.is_anon then 'Anonim' else p.name end, case when p.is_anon then '' else p.cls end, p.is_anon)
    returning id into i;
  insert into message_owners values(i,auth.uid());
  return i;
end $$;

create function my_conversation() returns uuid language plpgsql security definer set search_path=public as $$
declare i uuid;
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if not exists(select 1 from profiles where user_id=auth.uid()) then raise exception 'profil belum diisi'; end if;
  insert into conversations(student_id) values(auth.uid()) on conflict(student_id) do nothing;
  select id into i from conversations where student_id=auth.uid(); return i;
end $$;

-- Admin hanya melihat label anonim untuk siswa anonim.
create function admin_conversations() returns table(id uuid, label text, last_at timestamptz)
language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  return query select c.id,
    case when p.is_anon then 'Anonim #'||substr(c.id::text,1,4) else p.name||' · '||p.cls end,
    coalesce((select max(m.created_at) from private_messages m where m.conv_id=c.id), c.created_at)
  from conversations c left join profiles p on p.user_id=c.student_id order by 3 desc;
end $$;

-- Gerbang poster wajib: dicatat di server. Selesai hanya sah bila >= 25 detik sejak dimulai.
create function begin_gate() returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  insert into gate_status(user_id,ok,started_at) values(auth.uid(),false,now())
  on conflict(user_id) do update set ok=false, started_at=now();
end $$;
create function finish_gate() returns boolean language plpgsql security definer set search_path=public as $$
declare g gate_status;
begin
  select * into g from gate_status where user_id=auth.uid();
  if not found then return false; end if;
  if g.ok then return true; end if;
  if now()-g.started_at < interval '25 seconds' then return false; end if;
  update gate_status set ok=true where user_id=auth.uid();
  return true;
end $$;

-- ---------- hak akses minimum ----------
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
grant select on profiles, gate_status, public_messages, message_owners, conversations, private_messages to authenticated;
grant insert on private_messages to authenticated;
grant execute on function is_admin(), am_admin(), gate_ok(), set_profile(text,text,boolean), send_public(text),
  my_conversation(), admin_conversations(), begin_gate(), finish_gate() to authenticated;

alter publication supabase_realtime add table public_messages, private_messages;
