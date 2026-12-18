-- =====================================================================
-- RUANG FORUM OSIS — tabel konten: berita + agenda kegiatan, dan fungsi public_feed
-- Jalankan SETELAH supabase/schema.sql (Supabase > SQL Editor).
-- Aman dijalankan berulang kali: tidak menghapus tabel atau data yang ada.
--
-- Setelah berkas ini dijalankan, situs otomatis memakai data dari Supabase
-- dan landing page bisa menampilkan Sorotan Forum tanpa membuat akun anonim.
-- Jika berkas ini belum dijalankan, situs memakai data/berita.json,
-- data/agenda.json, dan bagian Sorotan Forum akan menampilkan empty state.
-- =====================================================================

create table if not exists news_posts(
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null check(char_length(title) between 3 and 180),
  excerpt text not null default '',
  body text not null default '',
  image text,
  category text not null default 'Kegiatan',
  published_at timestamptz,
  status text not null default 'draft' check(status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists events(
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null check(char_length(title) between 3 and 180),
  description text not null default '',
  category text not null default 'Kegiatan',
  starts_at timestamptz,
  ends_at timestamptz,
  location text,
  status text not null default 'draft' check(status in ('draft','published','selesai')),
  created_at timestamptz not null default now()
);

create index if not exists news_posts_pub_idx  on news_posts(status, published_at desc);
create index if not exists events_pub_idx       on events(status, starts_at);

-- ---------- RLS: hanya naskah terbit yang boleh dibaca publik ----------
alter table news_posts enable row level security;
alter table events enable row level security;

drop policy if exists np_read_pub   on news_posts;
drop policy if exists np_read_admin on news_posts;
drop policy if exists ev_read_pub   on events;
drop policy if exists ev_read_admin on events;

create policy np_read_pub on news_posts for select to anon, authenticated using (status = 'published');
create policy np_read_admin on news_posts for select to authenticated using (is_admin());
create policy ev_read_pub on events for select to anon, authenticated using (status in ('published','selesai'));
create policy ev_read_admin on events for select to authenticated using (is_admin());

grant usage on schema public to anon, authenticated;
grant select on news_posts, events to anon, authenticated;

-- =====================================================================
-- public_feed(): sumber data "Sorotan Forum" di landing page.
-- SECURITY DEFINER supaya bisa dibaca pengunjung tanpa akun/sesi,
-- sehingga pengunjung TIDAK perlu membuat akun anonim (hemat rate limit
-- Supabase untuk alamat IP sekolah yang sama).
-- Hanya kolom publik yang dikembalikan (tanpa identitas)}.
-- =====================================================================
create or replace function public_feed(lim int default 6)
returns table(id bigint, body text, author_name text, author_class text, is_anon boolean, created_at timestamptz)
language sql security definer stable set search_path=public
as $$
  select p.id, p.body, p.author_name, p.author_class, p.is_anon, p.created_at
  from public_messages p
  order by p.created_at desc
  limit greatest(1, least(coalesce(lim,6), 20));
$$;

grant execute on function public_feed(int) to anon, authenticated;

-- =====================================================================
-- Cara menerbitkan berita
-- =====================================================================
-- 1) Isi baris lewat Supabase > Table Editor (tabel news_posts).
-- 2) Isi: slug, title, excerpt, body, image, category, published_at.
-- 3) Terbitkan:
--
--    update news_posts
--       set status='published', published_at=coalesce(published_at, now())
--     where slug='slug-berita-kamu';
--
-- "image" diisi dengan path relatif, contoh:
--    /assets/berita/berita%201.jpg
--
-- Menarik naskah kembali ke draf:
--    update news_posts set status='draft' where slug='slug-berita-kamu';
--
-- =====================================================================
-- Cara membuat agenda kegiatan
-- =====================================================================
-- insert into events(title, description, category, starts_at, ends_at, location, status)
-- values ('Judul kegiatan','Keterangan singkat','Kegiatan','2026-03-14 08:00:00+07',null,'Aula sekolah','published');
--
-- Menandai kegiatan selesai:
--    update events set status='selesai' where title='Judul kegiatan';
-- =====================================================================
