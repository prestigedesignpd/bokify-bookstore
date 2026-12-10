-- Book Reviews Table & RLS Policies

create table if not exists public.book_reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  reviewer_name text not null check (char_length(trim(reviewer_name)) >= 2),
  reviewer_email text not null check (reviewer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null check (char_length(trim(comment)) >= 10),
  created_at timestamptz not null default now()
);

create index if not exists idx_book_reviews_book_id_created
  on public.book_reviews (book_id, created_at desc);

alter table public.book_reviews enable row level security;

drop policy if exists "Public can read book reviews" on public.book_reviews;
create policy "Public can read book reviews"
  on public.book_reviews
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can submit book reviews" on public.book_reviews;
create policy "Public can submit book reviews"
  on public.book_reviews
  for insert
  to anon, authenticated
  with check (true);
