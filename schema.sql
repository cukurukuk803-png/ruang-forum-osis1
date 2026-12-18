create table if not exists profiles(id uuid primary key default gen_random_uuid(), name text not null,cls text not null,is_anon boolean not null, active_at timestamptz default now());
create table if not exists admin_users(id uuid primary key default gen_random_uuid(),email text unique not null,hash text not null);
create table if not exists sessions(token text primary key,student uuid references profiles,admin_id uuid references admin_users,expires timestamptz not null,check(num_nonnulls(student,admin_id)=1));
create table if not exists gate_status(student uuid primary key references profiles,started timestamptz default now(),ok boolean default false);
create table if not exists messages_public(id serial primary key,student uuid references profiles,author_name text,author_class text,is_anon boolean,body text not null,created_at timestamptz default now());
create table if not exists conversations(id uuid primary key default gen_random_uuid(),student uuid unique references profiles);
create table if not exists messages_private(id serial primary key,conv_id uuid references conversations,from_admin boolean not null,body text not null,created_at timestamptz default now(),seen boolean default false);
create index if not exists by_conversation on messages_private(conv_id,id);
create table if not exists news_posts(id serial primary key,slug text unique not null,title text not null,excerpt text,body text,image text,category text,published_at timestamptz default now(),status text default 'draft');
create table if not exists events(id serial primary key,title text not null,description text,location text,category text,starts_at timestamptz not null,ends_at timestamptz,status text default 'draft');
create table if not exists posters(slot int primary key check(slot between 0 and 7),image text not null);

-- Retries are scoped to a sender. Never expose these keys in a feed.
alter table messages_public add column if not exists send_key uuid;
alter table messages_private add column if not exists send_key uuid;
alter table messages_private add column if not exists sender uuid;
create unique index if not exists public_retry on messages_public(student,send_key);
create unique index if not exists private_retry on messages_private(conv_id,sender,send_key);
create index if not exists unread_replies on messages_private(conv_id) where from_admin and not seen;
create index if not exists session_expiry on sessions(expires);
-- An anonymous conversation must stay anonymous even after a profile edit.
alter table conversations add column if not exists anonymous boolean default false;
update conversations c set anonymous=true from profiles p
 where c.student=p.id and p.is_anon and not c.anonymous;
