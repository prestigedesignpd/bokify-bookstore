-- Initial Book Platform Catalog & Community Schema
-- Run via Supabase SQL Editor or `supabase db push`

create extension if not exists pgcrypto;

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  tint_color text not null default '#EDF4F0',
  cover_image_url text,
  display_order integer not null default 0,
  is_featured boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Authors
create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  bio text,
  avatar_url text,
  book_count integer not null default 0 check (book_count >= 0),
  is_featured boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Books
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  description text not null,
  author_id uuid not null references public.authors(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  cover_image_url text not null,
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer check (
    compare_at_price_cents is null or compare_at_price_cents >= price_cents
  ),
  rating numeric(2,1) not null default 5.0 check (rating >= 0 and rating <= 5),
  is_featured boolean not null default false,
  is_top_weekly boolean not null default false,
  is_bestseller boolean not null default false,
  badge_text text,
  published_year integer,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- Indexes for common storefront filters
create index if not exists idx_categories_featured_order
  on public.categories (is_featured, display_order);

create index if not exists idx_authors_featured_order
  on public.authors (is_featured, display_order);

create index if not exists idx_books_category_id
  on public.books (category_id);

create index if not exists idx_books_author_id
  on public.books (author_id);

create index if not exists idx_books_featured_order
  on public.books (is_featured, display_order);

create index if not exists idx_books_top_weekly
  on public.books (is_top_weekly, display_order);

create index if not exists idx_books_bestseller
  on public.books (is_bestseller, display_order);

-- Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.authors enable row level security;
alter table public.books enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public read access for catalog tables
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read authors" on public.authors;
create policy "Public can read authors"
  on public.authors
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read books" on public.books;
create policy "Public can read books"
  on public.books
  for select
  to anon, authenticated
  using (true);

-- Insert-only policy for newsletter signups (no public SELECT to protect emails)
drop policy if exists "Public can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (true);
