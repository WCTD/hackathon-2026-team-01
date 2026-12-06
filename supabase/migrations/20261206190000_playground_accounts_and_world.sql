-- Documents behind the Math Playground leaderboard and shared blocks world.
-- The playground addresses each one as (collection, id); the rules below mirror how it uses them.

create table public.docs (
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  owner uuid not null references auth.users (id) on delete cascade,
  updated_at timestamptz not null default now(),
  primary key (collection, id),
  constraint docs_collection_known check (collection in ('players', 'blocks', 'pos', 'hits', 'ah', 'pay', 'chat')),
  constraint docs_id_length check (char_length(id) between 1 and 80),
  constraint docs_data_object check (jsonb_typeof(data) = 'object'),
  constraint docs_data_size check (octet_length(data::text) <= 8192)
);

create function public.stamp_docs() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.owner := coalesce(auth.uid(), new.owner);
  new.updated_at := now();
  return new;
end;
$$;

create trigger stamp_docs before insert or update on public.docs
  for each row execute function public.stamp_docs();

alter table public.docs enable row level security;

create policy docs_read on public.docs for select to authenticated using (true);

create policy docs_insert on public.docs for insert to authenticated
  with check (
    owner = (select auth.uid())
    and case collection
      when 'blocks' then id ~ '^v2_[0-9]{1,4}_[0-9]{1,4}_[0-9]{1,4}$'
      when 'ah' then starts_with(id, left((select auth.uid())::text, 24) || '_') and data ->> 's' = (select auth.uid())::text
      when 'pay' then data ? 'to'
      else id = (select auth.uid())::text
    end
  );

create policy docs_update on public.docs for update to authenticated
  using (
    case collection
      when 'blocks' then true
      when 'ah' then owner = (select auth.uid())
      when 'pay' then owner = (select auth.uid())
      else id = (select auth.uid())::text
    end
  )
  with check (
    owner = (select auth.uid())
    and case collection
      when 'blocks' then id ~ '^v2_[0-9]{1,4}_[0-9]{1,4}_[0-9]{1,4}$'
      when 'ah' then data ->> 's' = (select auth.uid())::text
      when 'pay' then data ? 'to'
      else id = (select auth.uid())::text
    end
  );

-- Buying a listing deletes it, so any signed-in player may delete one. A payment is cleared by its recipient.
create policy docs_delete on public.docs for delete to authenticated
  using (
    case collection
      when 'blocks' then false
      when 'ah' then true
      when 'pay' then owner = (select auth.uid()) or data ->> 'to' = (select auth.uid())::text
      else id = (select auth.uid())::text
    end
  );

revoke all on public.docs from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;

alter publication supabase_realtime add table public.docs;

-- One saved copy of a learner's Math Playground progress, readable only by that learner.
create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now(),
  constraint progress_state_object check (jsonb_typeof(state) = 'object'),
  constraint progress_state_size check (octet_length(state::text) <= 1048576)
);

create function public.touch_progress() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger touch_progress before insert or update on public.progress
  for each row execute function public.touch_progress();

alter table public.progress enable row level security;

create policy progress_own on public.progress for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.progress from anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;
