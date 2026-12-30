import "server-only";
import postgres from "postgres";
// Neon Postgres. 주소는 Vercel 환경변수에서만 읽습니다.
const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
export const hasDb = !!url;
const g = globalThis as { __sql?: postgres.Sql; __ready?: Promise<unknown> };
const raw = () => { if (!url) throw new Error("no-db"); return (g.__sql ??= postgres(url, { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 15, onnotice: () => {} })); };
const SCHEMA = `
create table if not exists users (id uuid primary key default gen_random_uuid(), provider text not null, sub text not null, name text not null, email text, admin boolean not null default false, verified_name text, verified_at timestamptz, created_at timestamptz not null default now(), unique (provider, sub));
create table if not exists sessions (hash text primary key, user_id uuid not null references users on delete cascade, expires_at timestamptz not null);
create table if not exists saved (user_id uuid not null references users on delete cascade, home text not null, created_at timestamptz not null default now(), primary key (user_id, home));
create table if not exists listings (id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, status text not null default 'draft', sample boolean not null default false, data jsonb not null, reason text, doc_ok_at timestamptz, owner_name text, live_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table listings add column if not exists owner_name text;
alter table listings add column if not exists demo text;
create unique index if not exists listings_demo on listings (demo);
create index if not exists listings_status on listings (status, live_at desc);
create table if not exists files (id uuid primary key default gen_random_uuid(), listing_id uuid not null references listings on delete cascade, slot int not null, path text not null, created_at timestamptz not null default now(), unique (listing_id, slot));
create table if not exists threads (id uuid primary key default gen_random_uuid(), listing_id uuid not null references listings on delete cascade, asker uuid not null references users on delete cascade, created_at timestamptz not null default now(), unique (listing_id, asker));
create table if not exists messages (id bigserial primary key, thread_id uuid not null references threads on delete cascade, sender uuid not null references users on delete cascade, body text not null, read_at timestamptz, created_at timestamptz not null default now());
create index if not exists messages_thread on messages (thread_id, id);
create table if not exists reports (id bigserial primary key, listing_id uuid not null references listings on delete cascade, user_id uuid not null references users on delete cascade, reason text not null, created_at timestamptz not null default now(), unique (listing_id, user_id));
create table if not exists identity_requests (id text primary key, user_id uuid not null references users on delete cascade, created_at timestamptz not null default now());
`;
/** 처음 쓸 때 표가 없으면 만듭니다. 동시에 여러 곳에서 불러도 한 번만 실행됩니다. */
export async function db(): Promise<postgres.Sql> {
  const sql = raw();
  g.__ready ??= sql.begin(async (t) => { await t`select pg_advisory_xact_lock(12500125)`; await t.unsafe(SCHEMA); }).catch((e) => { g.__ready = undefined; throw e; });
  await g.__ready; return sql;
}
