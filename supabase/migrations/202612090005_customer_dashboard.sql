-- Customer Dashboard, Saved Books, Author Follows, Orders, and Notifications

create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  bio text not null default '',
  favorite_genres jsonb not null default '[]'::jsonb,
  avatar_url text,
  updated_at timestamptz not null default now()
);

alter table public.customer_profiles enable row level security;

create policy "Users can view own profile"
  on public.customer_profiles for select
  using (auth.uid() = user_id);

create policy "Users can upsert own profile"
  on public.customer_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.customer_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.saved_books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);

alter table public.saved_books enable row level security;

create policy "Users manage own saved books"
  on public.saved_books for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.author_follows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid not null references public.authors(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, author_id)
);

alter table public.author_follows enable row level security;

create policy "Users manage own author follows"
  on public.author_follows for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_number text not null unique,
  status text not null default 'processing' check (status in ('processing', 'shipped', 'delivered', 'cancelled')),
  total_cents integer not null check (total_cents >= 0),
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Users view and manage own orders"
  on public.orders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  title text not null,
  slug text not null,
  author_name text not null,
  cover_image_url text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  reading_status text not null default 'to_read' check (reading_status in ('to_read', 'reading', 'finished'))
);

alter table public.order_items enable row level security;

create policy "Users view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

create policy "Users insert own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

create policy "Users update own order items"
  on public.order_items for update
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

create table if not exists public.customer_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  kind text not null default 'order' check (kind in ('order', 'author', 'promo')),
  is_read boolean not null default false,
  action_path text,
  created_at timestamptz not null default now()
);

alter table public.customer_notifications enable row level security;

create policy "Users manage own notifications"
  on public.customer_notifications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
