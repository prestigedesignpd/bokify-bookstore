-- Blog Posts Table & Public Read RLS

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  category text not null default 'Reading Culture',
  read_time_minutes integer not null default 5 check (read_time_minutes > 0),
  cover_image_url text not null,
  inset_image_url text,
  content_intro text not null,
  callout_quote text not null,
  section_heading text not null,
  section_body text not null,
  highlights jsonb not null default '[]'::jsonb,
  closing_heading text not null,
  closing_body text not null,
  author_name text not null,
  author_role text not null,
  author_bio text not null,
  author_avatar_url text,
  is_featured boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_published_at
  on public.blog_posts (published_at desc);

alter table public.blog_posts enable row level security;

drop policy if exists "Public can read blog posts" on public.blog_posts;
create policy "Public can read blog posts"
  on public.blog_posts
  for select
  to anon, authenticated
  using (true);
