-- Ensure anon and authenticated roles have table privileges alongside RLS policies

grant usage on schema public to anon, authenticated;

grant select on
  public.categories,
  public.authors,
  public.books,
  public.book_reviews,
  public.blog_posts,
  public.publishers,
  public.site_settings,
  public.homepage_content
to anon, authenticated;

grant insert on
  public.newsletter_subscribers,
  public.book_reviews,
  public.contact_messages
to anon, authenticated;

grant select, insert, update, delete on
  public.customer_profiles,
  public.saved_books,
  public.author_follows,
  public.orders,
  public.order_items,
  public.customer_notifications,
  public.user_roles,
  public.payments
to authenticated;
