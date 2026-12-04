create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  bachs_customer_id text,
  bachs_subscription_id text not null unique,
  bachs_product_id text not null,
  status text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  event_created_at timestamptz not null
);

create table if not exists public.billing_webhook_events (
  event_id text primary key,
  event_type text not null,
  event_created_at timestamptz not null,
  processed_at timestamptz not null default now()
);

create table if not exists public.transfers (
  id text primary key,
  owner_id uuid references auth.users (id) on delete set null,
  upload_token_hash text,
  status text not null check (status in ('uploading', 'complete', 'expired')),
  expires_in text not null,
  expires_at timestamptz not null,
  total_size bigint not null check (total_size >= 0),
  file_count integer not null check (file_count > 0),
  password_hash text,
  download_count integer not null default 0,
  created_at timestamptz not null default now(),
  check (owner_id is not null or upload_token_hash is not null)
);

create table if not exists public.transfer_files (
  id text primary key,
  transfer_id text not null references public.transfers (id) on delete cascade,
  object_key text not null unique,
  multipart_upload_id text,
  name text not null,
  size bigint not null check (size >= 0),
  content_type text not null,
  status text not null check (status in ('uploading', 'complete')),
  created_at timestamptz not null default now()
);

create index if not exists transfers_expiry_idx on public.transfers (expires_at);
create index if not exists transfers_owner_idx on public.transfers (owner_id);
create index if not exists transfer_files_transfer_idx on public.transfer_files (transfer_id);

alter table public.subscriptions enable row level security;
alter table public.billing_webhook_events enable row level security;
alter table public.transfers enable row level security;
alter table public.transfer_files enable row level security;

create policy "Users can read their own subscription"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.apply_bachs_subscription_event(
  p_event_id text,
  p_event_type text,
  p_event_created_at timestamptz,
  p_user_id uuid,
  p_subscription_id text,
  p_customer_id text,
  p_product_id text,
  p_status text,
  p_current_period_end timestamptz,
  p_cancel_at_period_end boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.billing_webhook_events (event_id, event_type, event_created_at)
  values (p_event_id, p_event_type, p_event_created_at)
  on conflict (event_id) do nothing;

  if not found then
    return;
  end if;

  insert into public.subscriptions (
    user_id,
    bachs_customer_id,
    bachs_subscription_id,
    bachs_product_id,
    status,
    current_period_end,
    cancel_at_period_end,
    event_created_at
  )
  values (
    p_user_id,
    p_customer_id,
    p_subscription_id,
    p_product_id,
    p_status,
    p_current_period_end,
    p_cancel_at_period_end,
    p_event_created_at
  )
  on conflict (user_id) do update
  set
    bachs_customer_id = excluded.bachs_customer_id,
    bachs_subscription_id = excluded.bachs_subscription_id,
    bachs_product_id = excluded.bachs_product_id,
    status = excluded.status,
    current_period_end = excluded.current_period_end,
    cancel_at_period_end = excluded.cancel_at_period_end,
    event_created_at = excluded.event_created_at
  where public.subscriptions.event_created_at <= excluded.event_created_at;
end;
$$;

revoke all on function public.apply_bachs_subscription_event(
  text, text, timestamptz, uuid, text, text, text, text, timestamptz, boolean
) from public, anon, authenticated;
grant execute on function public.apply_bachs_subscription_event(
  text, text, timestamptz, uuid, text, text, text, text, timestamptz, boolean
) to service_role;

create or replace function public.record_transfer_download(p_transfer_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.transfers
  set download_count = download_count + 1
  where id = p_transfer_id
    and status = 'complete'
    and expires_at > now();

  return found;
end;
$$;

revoke all on function public.record_transfer_download(text) from public, anon, authenticated;
grant execute on function public.record_transfer_download(text) to service_role;
