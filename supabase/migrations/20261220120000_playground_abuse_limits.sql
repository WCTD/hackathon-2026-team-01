-- Abuse limits for the shared playground tables.
-- A per-player write budget, server-side receipts so a coin payment can only follow a real
-- auction sale and only once, bounded listings, and a tighter shape for shared blocks.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Write budget: each signed-in player gets 1200 row operations a minute across both tables.
-- An upsert that lands on an existing row fires both the insert and the update trigger, so it costs two.
create table private.write_budget (
  user_id uuid primary key,
  window_start timestamptz not null,
  writes integer not null
);
revoke all on private.write_budget from public, anon, authenticated;

create function private.charge_write() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  minute timestamptz := date_trunc('minute', clock_timestamp());
  used integer;
begin
  if uid is not null then
    insert into private.write_budget as b (user_id, window_start, writes)
      values (uid, minute, 1)
    on conflict (user_id) do update
      set writes = case when b.window_start = excluded.window_start then b.writes + 1 else 1 end,
          window_start = excluded.window_start
    returning writes into used;
    if used > 1200 then
      raise exception 'rate_limited: too many writes this minute' using errcode = '54000';
    end if;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger charge_docs before insert or update or delete on public.docs
  for each row execute function private.charge_write();
create trigger charge_progress before insert or update or delete on public.progress
  for each row execute function private.charge_write();

-- Sale receipts: written by the database when a player removes someone else's listing.
create table private.ah_sales (
  lid text primary key,
  seller uuid not null,
  buyer uuid not null,
  price integer not null,
  paid boolean not null default false,
  sold_at timestamptz not null default now()
);
revoke all on private.ah_sales from public, anon, authenticated;

create function private.record_sale() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.collection = 'ah' and auth.uid() is not null and auth.uid() <> old.owner
     and (old.data ->> 'p') ~ '^[1-9][0-9]{0,4}$' then
    insert into private.ah_sales (lid, seller, buyer, price)
      values (old.id, old.owner, auth.uid(), (old.data ->> 'p')::integer)
    on conflict (lid) do nothing;
  end if;
  return old;
end;
$$;

create trigger record_sale after delete on public.docs
  for each row execute function private.record_sale();

-- True only for the buyer of an unpaid sale, paying the listed price to the seller.
create function private.paid_for(listing text, recipient text, amount text) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.ah_sales s
    where s.lid = listing
      and s.buyer = auth.uid()
      and not s.paid
      and s.seller::text = recipient
      and s.price::text = amount
  );
$$;
revoke all on function private.paid_for(text, text, text) from public;
grant execute on function private.paid_for(text, text, text) to authenticated;

create function private.settle_sale() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.collection = 'pay' then
    update private.ah_sales set paid = true where lid = new.id and buyer = auth.uid();
  end if;
  return new;
end;
$$;

create trigger settle_sale after insert on public.docs
  for each row execute function private.settle_sale();

-- Policies, restated with the new limits.
drop policy docs_insert on public.docs;
create policy docs_insert on public.docs for insert to authenticated
  with check (
    owner = (select auth.uid())
    and case collection
      when 'blocks' then id ~ '^v2_[0-9]{1,3}_[0-9]{1,3}_[0-9]{1,3}$' and jsonb_typeof(data -> 'b') = 'number'
      when 'ah' then starts_with(id, left((select auth.uid())::text, 24) || '_')
        and data ->> 's' = (select auth.uid())::text
        and (data ->> 'p') ~ '^[1-9][0-9]{0,4}$'
        and (data ->> 'n') ~ '^[1-9][0-9]?$' and (data ->> 'n')::integer <= 64
        and (select count(*) from public.docs d where d.collection = 'ah' and d.owner = (select auth.uid())) < 5
      when 'pay' then private.paid_for(id, data ->> 'to', data ->> 'amt')
      else id = (select auth.uid())::text
    end
  );

drop policy docs_update on public.docs;
create policy docs_update on public.docs for update to authenticated
  using (
    case collection
      when 'blocks' then true
      when 'ah' then owner = (select auth.uid())
      when 'pay' then false
      else id = (select auth.uid())::text
    end
  )
  with check (
    owner = (select auth.uid())
    and case collection
      when 'blocks' then id ~ '^v2_[0-9]{1,3}_[0-9]{1,3}_[0-9]{1,3}$' and jsonb_typeof(data -> 'b') = 'number'
      when 'ah' then data ->> 's' = (select auth.uid())::text
        and (data ->> 'p') ~ '^[1-9][0-9]{0,4}$'
        and (data ->> 'n') ~ '^[1-9][0-9]?$' and (data ->> 'n')::integer <= 64
      when 'pay' then false
      else id = (select auth.uid())::text
    end
  );

create index docs_owner_collection on public.docs (owner, collection);
