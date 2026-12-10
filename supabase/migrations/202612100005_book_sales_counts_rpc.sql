-- Public read-only aggregate of units sold per book (excluding cancelled orders)
-- so storefront Bestsellers can rank by admin tick + most bought.

create or replace function public.get_book_sales_counts()
returns table (book_id uuid, units_sold bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    oi.book_id,
    coalesce(sum(oi.quantity), 0)::bigint as units_sold
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.status <> 'cancelled'
    and oi.book_id is not null
  group by oi.book_id;
$$;

grant execute on function public.get_book_sales_counts() to anon, authenticated;
