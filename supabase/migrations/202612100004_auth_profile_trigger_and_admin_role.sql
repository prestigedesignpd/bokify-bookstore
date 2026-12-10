-- Add email to customer_profiles, auto-create profiles on auth.users signup,
-- backfill existing auth.users, and bootstrap super_admin role if user_roles is empty.

alter table public.customer_profiles
  add column if not exists email text not null default '';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  derived_name text;
begin
  derived_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(split_part(coalesce(new.email, ''), '@', 1)), ''),
    'Reader'
  );

  insert into public.customer_profiles (user_id, display_name, email)
  values (new.id, derived_name, coalesce(new.email, ''))
  on conflict (user_id) do update
    set email = excluded.email,
        display_name = case
          when public.customer_profiles.display_name = '' or public.customer_profiles.display_name = 'Reader'
            then excluded.display_name
          else public.customer_profiles.display_name
        end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any existing auth.users into customer_profiles
insert into public.customer_profiles (user_id, display_name, email)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'username'), ''),
    nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(split_part(coalesce(u.email, ''), '@', 1)), ''),
    'Reader'
  ),
  coalesce(u.email, '')
from auth.users u
on conflict (user_id) do update
  set email = excluded.email;

-- If user_roles has no entries yet and auth.users has at least one user,
-- grant super_admin to the earliest registered user so Supabase RLS admin actions work.
insert into public.user_roles (user_id, role)
select u.id, 'super_admin'
from auth.users u
where not exists (select 1 from public.user_roles)
order by u.created_at asc
limit 1
on conflict (user_id) do nothing;
