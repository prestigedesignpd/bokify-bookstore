-- Coupons table, review moderation status, customer saved address, and avatars bucket

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  type text not null check (type in ('percent', 'fixed_cents', 'free_shipping')),
  value integer not null default 0 check (value >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;

drop policy if exists "Public can read active coupons" on public.coupons;
create policy "Public can read active coupons"
  on public.coupons for select
  using (true);

drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons"
  on public.coupons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.coupons to anon, authenticated;
grant insert, update, delete on public.coupons to authenticated;

insert into public.coupons (code, label, type, value, is_active)
values
  ('BOKIFY15', '15% off your reading order', 'percent', 15, true),
  ('WELCOME20', '20% off welcome discount', 'percent', 20, true),
  ('READ10', '$10.00 USD off', 'fixed_cents', 1000, true),
  ('FREESHIP', 'Complimentary shipping', 'free_shipping', 0, true)
on conflict (code) do nothing;

alter table public.book_reviews
  add column if not exists is_approved boolean not null default true;

alter table public.customer_profiles
  add column if not exists saved_address text not null default '',
  add column if not exists saved_city text not null default '',
  add column if not exists saved_postal_code text not null default '',
  add column if not exists saved_country text not null default 'United States';

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars" on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated upload avatars" on storage.objects;
create policy "Authenticated upload avatars" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars');
