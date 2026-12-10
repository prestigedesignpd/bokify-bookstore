-- Admin CMS, Publishers, Payments, Site Settings, Homepage Content, and Roles

create table if not exists public.publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  country text not null default 'United States',
  website text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.publishers enable row level security;

create policy "Public can read active publishers"
  on public.publishers for select
  using (true);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('super_admin', 'catalog_editor', 'order_support', 'customer')),
  permissions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

create policy "Users can view own role"
  on public.user_roles for select
  using (auth.uid() = user_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  order_number text not null,
  customer_email text not null,
  method text not null default 'card' check (method in ('card', 'express', 'cod')),
  status text not null default 'paid' check (status in ('paid', 'pending', 'refunded')),
  amount_cents integer not null check (amount_cents >= 0),
  coupon_code text,
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;

create policy "Admins manage payments"
  on public.payments for all
  using (
    exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid()
        and user_roles.role in ('super_admin', 'order_support')
    )
  );

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'Bokify',
  support_email text not null default 'info@bokifysitemail.com',
  support_phone text not null default '+00 123 456 789',
  store_address text not null default '4965 Graystone Lakes, Milledgeville, NY',
  free_shipping_threshold_cents integer not null default 3500,
  standard_shipping_cents integer not null default 595,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public reads site settings"
  on public.site_settings for select
  using (true);

create table if not exists public.homepage_content (
  id integer primary key default 1 check (id = 1),
  hero_badge text not null default 'Sale Up To 15% Off',
  hero_title text not null default 'Peak 30 Books To Make It A Great Year',
  hero_cta_label text not null default 'Shop Now',
  promo_left_title text not null default 'Get 15% off For All new Book',
  promo_right_title text not null default 'Find Book for All Ages',
  newsletter_title text not null default 'Join the community',
  newsletter_subtitle text not null default 'For newest books updates',
  updated_at timestamptz not null default now()
);

alter table public.homepage_content enable row level security;

create policy "Public reads homepage content"
  on public.homepage_content for select
  using (true);

insert into storage.buckets (id, name, public)
values ('book-covers', 'book-covers', true)
on conflict (id) do nothing;
