create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role text not null default 'employee' check (role in ('admin','employee')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.equipment (
  id bigint generated always as identity primary key,
  name text not null,
  category text,
  total_quantity int not null check (total_quantity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  equipment_id bigint not null references public.equipment,
  quantity int not null check (quantity > 0),
  date_needed date not null,
  reason text not null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','returned','cancelled')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- keep updated_at current
create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.equipment
for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.requests
for each row execute function public.set_updated_at();

-- create a profile for every new auth user
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.email));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and deleted_at is null)
$$;

-- stock left
create function public.available_quantity(item bigint) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select (e.total_quantity - coalesce(sum(r.quantity), 0))::int
    from public.equipment e
    left join public.requests r on r.equipment_id = e.id
      and r.status = 'approved' and r.deleted_at is null
    where e.id = item and e.deleted_at is null
    group by e.id
  ), 0)
$$;

-- block over-approval
create function public.check_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.equipment where id = new.equipment_id for update;
  if new.quantity > public.available_quantity(new.equipment_id) then
    raise exception 'Not enough stock';
  end if;
  return new;
end $$;

create trigger check_stock_on_approve before update on public.requests
for each row when (new.status = 'approved' and old.status <> 'approved')
execute function public.check_stock();

alter table public.profiles enable row level security;
alter table public.equipment enable row level security;
alter table public.requests enable row level security;

grant select on public.profiles to authenticated;
grant select, insert, update on public.equipment, public.requests to authenticated;
revoke delete on public.equipment, public.requests from authenticated;

create policy "read own or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "read equipment" on public.equipment for select to authenticated
  using (deleted_at is null or public.is_admin());
create policy "admin manages equipment" on public.equipment for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read own or admin" on public.requests for select to authenticated
  using ((user_id = auth.uid() and deleted_at is null) or public.is_admin());
create policy "create own pending" on public.requests for insert to authenticated
  with check (
    user_id = auth.uid() and status = 'pending'
    and admin_note is null and deleted_at is null
    and exists (select 1 from public.profiles p
      where p.id = auth.uid() and p.deleted_at is null)
    and exists (select 1 from public.equipment e
      where e.id = equipment_id and e.deleted_at is null)
  );
create policy "cancel own pending" on public.requests for update to authenticated
  using (user_id = auth.uid() and status = 'pending' and deleted_at is null)
  with check (user_id = auth.uid() and status = 'cancelled' and deleted_at is null);
create policy "admin updates" on public.requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());