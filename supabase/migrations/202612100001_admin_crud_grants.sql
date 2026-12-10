-- Admin CRUD grants, helper function, storage policies, and default CMS rows

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role in ('super_admin', 'catalog_editor', 'order_support')
  );
$$;

grant execute on function public.is_admin() to authenticated;

grant select, insert, update, delete on
  public.books,
  public.authors,
  public.categories,
  public.publishers,
  public.blog_posts,
  public.book_reviews,
  public.newsletter_subscribers,
  public.site_settings,
  public.homepage_content,
  public.orders,
  public.order_items,
  public.payments,
  public.customer_notifications,
  public.customer_profiles,
  public.user_roles
to authenticated;

-- Admin policies for catalog & CMS
drop policy if exists "Admins manage books" on public.books;
create policy "Admins manage books" on public.books for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage authors" on public.authors;
create policy "Admins manage authors" on public.authors for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage publishers" on public.publishers;
create policy "Admins manage publishers" on public.publishers for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage blog posts" on public.blog_posts;
create policy "Admins manage blog posts" on public.blog_posts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage homepage content" on public.homepage_content;
create policy "Admins manage homepage content" on public.homepage_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Admin policies for orders, notifications, reviews, newsletter & users
drop policy if exists "Admins manage all orders" on public.orders;
create policy "Admins manage all orders" on public.orders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage all order items" on public.order_items;
create policy "Admins manage all order items" on public.order_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage all customer notifications" on public.customer_notifications;
create policy "Admins manage all customer notifications" on public.customer_notifications for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins view all profiles" on public.customer_profiles;
create policy "Admins view all profiles" on public.customer_profiles for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins manage user roles" on public.user_roles;
create policy "Admins manage user roles" on public.user_roles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage reviews" on public.book_reviews;
create policy "Admins manage reviews" on public.book_reviews for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage newsletter subscribers" on public.newsletter_subscribers;
create policy "Admins manage newsletter subscribers" on public.newsletter_subscribers for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Storage policies for book-covers bucket
drop policy if exists "Public read book covers" on storage.objects;
create policy "Public read book covers" on storage.objects for select
  using (bucket_id = 'book-covers');

drop policy if exists "Authenticated upload book covers" on storage.objects;
create policy "Authenticated upload book covers" on storage.objects for insert to authenticated
  with check (bucket_id = 'book-covers');

drop policy if exists "Authenticated update book covers" on storage.objects;
create policy "Authenticated update book covers" on storage.objects for update to authenticated
  using (bucket_id = 'book-covers');

-- Ensure default site_settings and homepage_content rows exist
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
insert into public.homepage_content (id) values (1) on conflict (id) do nothing;
