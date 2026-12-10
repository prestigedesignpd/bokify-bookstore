-- Add customer details on orders and allow book-covers uploads

alter table public.orders
  add column if not exists customer_name text not null default '',
  add column if not exists customer_email text not null default '',
  add column if not exists shipping_address text not null default '',
  add column if not exists coupon_code text;

drop policy if exists "Public upload book covers" on storage.objects;
create policy "Public upload book covers"
  on storage.objects for insert
  with check (bucket_id = 'book-covers');

drop policy if exists "Public update book covers" on storage.objects;
create policy "Public update book covers"
  on storage.objects for update
  using (bucket_id = 'book-covers');
