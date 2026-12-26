-- ============================================================================
-- ScanHerb Core Schema (Idempotent Migration)
-- Tables: profiles, plants_catalog, scans, user_quotas
-- RPCs:   get_scan_quota, consume_scan_quota
-- Bucket: scan-images (private)
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. User Profiles (synced preferences & saved codex)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  user_profile jsonb,
  history_data jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.profiles enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Users can view own profile.'
  ) then
    create policy "Users can view own profile."
      on public.profiles for select
      using (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Users can insert their own profile.'
  ) then
    create policy "Users can insert their own profile."
      on public.profiles for insert
      with check (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Users can update own profile.'
  ) then
    create policy "Users can update own profile."
      on public.profiles for update
      using (auth.uid() = id);
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 2. Shared Botanical Catalog Cache (indexed by scientific name + language)
-- ----------------------------------------------------------------------------
create table if not exists public.plants_catalog (
  id uuid primary key default gen_random_uuid(),
  scientific_name text not null,
  scientific_name_normalized text not null,
  lang text not null check (lang in ('es', 'en')),
  family text,
  genus text,
  common_names text[] not null default '{}',
  morphology jsonb not null default '{}'::jsonb,
  analysis_json jsonb not null,
  verified_image_url text,
  source_attribution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (scientific_name_normalized, lang)
);

create index if not exists idx_plants_catalog_common_names
  on public.plants_catalog using gin (common_names);

create index if not exists idx_plants_catalog_scientific_norm
  on public.plants_catalog (scientific_name_normalized);

alter table public.plants_catalog enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'plants_catalog' and policyname = 'Catalog is publicly readable.'
  ) then
    create policy "Catalog is publicly readable."
      on public.plants_catalog for select
      to anon, authenticated
      using (true);
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 3. Scan History Log
-- ----------------------------------------------------------------------------
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  device_id text,
  scientific_name text,
  plant_catalog_id uuid references public.plants_catalog(id) on delete set null,
  organs text[] not null default '{}',
  plantnet_score numeric(5,4),
  confidence_band text check (confidence_band in ('verified', 'ambiguous', 'low_confidence', 'not_a_plant')),
  top_candidates jsonb not null default '[]'::jsonb,
  storage_paths text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_scans_user_created
  on public.scans (user_id, created_at desc);

create index if not exists idx_scans_device_created
  on public.scans (device_id, created_at desc);

alter table public.scans enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'scans' and policyname = 'Users can view own scans.'
  ) then
    create policy "Users can view own scans."
      on public.scans for select
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'scans' and policyname = 'Users can delete own scans.'
  ) then
    create policy "Users can delete own scans."
      on public.scans for delete
      using (auth.uid() = user_id);
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 4. User Quotas (3 free scans/day; unlimited for Pro / Founder)
-- ----------------------------------------------------------------------------
create table if not exists public.user_quotas (
  quota_key text primary key,
  user_id uuid unique references auth.users(id) on delete cascade,
  plan_tier text not null default 'free'
    check (plan_tier in ('free', 'pro_monthly', 'pro_annual', 'pro_family', 'founder')),
  daily_scans_used int not null default 0,
  monthly_scans_used int not null default 0,
  daily_limit int default 3,
  last_reset_date date not null default current_date,
  last_month_reset text not null default to_char(current_date, 'YYYY-MM'),
  updated_at timestamptz not null default now()
);

alter table public.user_quotas enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_quotas' and policyname = 'Users can view own quota.'
  ) then
    create policy "Users can view own quota."
      on public.user_quotas for select
      using (auth.uid() = user_id);
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 5. RPCs for Quota Inspection & Atomic Consumption
-- ----------------------------------------------------------------------------
create or replace function public.is_unlimited_plan(p_plan_tier text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_plan_tier, 'free') in ('pro_monthly', 'pro_annual', 'pro_family', 'founder');
$$;

create or replace function public.get_scan_quota(
  p_quota_key text,
  p_plan_tier text default 'free'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.user_quotas%rowtype;
  v_effective_plan text;
  v_is_unlimited boolean;
  v_daily_limit int;
  v_daily_used int;
  v_monthly_used int;
  v_today date := current_date;
  v_month text := to_char(current_date, 'YYYY-MM');
  v_reset_at timestamptz := date_trunc('day', now() + interval '1 day');
begin
  select * into v_row
  from public.user_quotas
  where quota_key = p_quota_key;

  if not found then
    v_effective_plan := case
      when p_plan_tier in ('free', 'pro_monthly', 'pro_annual', 'pro_family', 'founder') then p_plan_tier
      else 'free'
    end;
    v_is_unlimited := public.is_unlimited_plan(v_effective_plan);
    v_daily_limit := case when v_is_unlimited then null else 3 end;

    return jsonb_build_object(
      'allowed', true,
      'remaining', case when v_is_unlimited then null else v_daily_limit end,
      'daily_limit', v_daily_limit,
      'daily_used', 0,
      'monthly_used', 0,
      'plan_tier', v_effective_plan,
      'is_unlimited', v_is_unlimited,
      'reset_at', v_reset_at
    );
  end if;

  -- Prefer the higher privilege tier between stored tier and requested tier
  if public.is_unlimited_plan(v_row.plan_tier) then
    v_effective_plan := v_row.plan_tier;
  elsif p_plan_tier in ('pro_monthly', 'pro_annual', 'pro_family', 'founder') then
    v_effective_plan := p_plan_tier;
  else
    v_effective_plan := v_row.plan_tier;
  end if;

  v_is_unlimited := public.is_unlimited_plan(v_effective_plan);
  v_daily_limit := case when v_is_unlimited then null else 3 end;
  v_daily_used := case when v_row.last_reset_date < v_today then 0 else v_row.daily_scans_used end;
  v_monthly_used := case when v_row.last_month_reset <> v_month then 0 else v_row.monthly_scans_used end;

  return jsonb_build_object(
    'allowed', v_is_unlimited or (v_daily_used < v_daily_limit),
    'remaining', case when v_is_unlimited then null else greatest(v_daily_limit - v_daily_used, 0) end,
    'daily_limit', v_daily_limit,
    'daily_used', v_daily_used,
    'monthly_used', v_monthly_used,
    'plan_tier', v_effective_plan,
    'is_unlimited', v_is_unlimited,
    'reset_at', v_reset_at
  );
end;
$$;

create or replace function public.consume_scan_quota(
  p_quota_key text,
  p_user_id uuid default null,
  p_plan_tier text default 'free'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.user_quotas%rowtype;
  v_effective_plan text;
  v_is_unlimited boolean;
  v_daily_limit int;
  v_today date := current_date;
  v_month text := to_char(current_date, 'YYYY-MM');
  v_reset_at timestamptz := date_trunc('day', now() + interval '1 day');
  v_safe_plan text := case
    when p_plan_tier in ('free', 'pro_monthly', 'pro_annual', 'pro_family', 'founder') then p_plan_tier
    else 'free'
  end;
begin
  insert into public.user_quotas (
    quota_key, user_id, plan_tier, daily_scans_used, monthly_scans_used, daily_limit, last_reset_date, last_month_reset
  )
  values (
    p_quota_key,
    p_user_id,
    v_safe_plan,
    0,
    0,
    case when public.is_unlimited_plan(v_safe_plan) then null else 3 end,
    v_today,
    v_month
  )
  on conflict (quota_key) do nothing;

  select * into v_row
  from public.user_quotas
  where quota_key = p_quota_key
  for update;

  if v_row.last_reset_date < v_today then
    v_row.daily_scans_used := 0;
    v_row.last_reset_date := v_today;
  end if;

  if v_row.last_month_reset <> v_month then
    v_row.monthly_scans_used := 0;
    v_row.last_month_reset := v_month;
  end if;

  if public.is_unlimited_plan(v_row.plan_tier) then
    v_effective_plan := v_row.plan_tier;
  elsif public.is_unlimited_plan(v_safe_plan) then
    v_effective_plan := v_safe_plan;
  else
    v_effective_plan := 'free';
  end if;

  v_is_unlimited := public.is_unlimited_plan(v_effective_plan);
  v_daily_limit := case when v_is_unlimited then null else 3 end;

  if not v_is_unlimited and v_row.daily_scans_used >= v_daily_limit then
    update public.user_quotas
    set
      plan_tier = v_effective_plan,
      daily_limit = v_daily_limit,
      daily_scans_used = v_row.daily_scans_used,
      monthly_scans_used = v_row.monthly_scans_used,
      last_reset_date = v_row.last_reset_date,
      last_month_reset = v_row.last_month_reset,
      user_id = coalesce(user_id, p_user_id),
      updated_at = now()
    where quota_key = p_quota_key;

    return jsonb_build_object(
      'allowed', false,
      'remaining', 0,
      'daily_limit', v_daily_limit,
      'daily_used', v_row.daily_scans_used,
      'monthly_used', v_row.monthly_scans_used,
      'plan_tier', v_effective_plan,
      'is_unlimited', false,
      'reset_at', v_reset_at
    );
  end if;

  v_row.daily_scans_used := v_row.daily_scans_used + 1;
  v_row.monthly_scans_used := v_row.monthly_scans_used + 1;

  update public.user_quotas
  set
    plan_tier = v_effective_plan,
    daily_limit = v_daily_limit,
    daily_scans_used = v_row.daily_scans_used,
    monthly_scans_used = v_row.monthly_scans_used,
    last_reset_date = v_row.last_reset_date,
    last_month_reset = v_row.last_month_reset,
    user_id = coalesce(user_id, p_user_id),
    updated_at = now()
  where quota_key = p_quota_key;

  return jsonb_build_object(
    'allowed', true,
    'remaining', case when v_is_unlimited then null else greatest(v_daily_limit - v_row.daily_scans_used, 0) end,
    'daily_limit', v_daily_limit,
    'daily_used', v_row.daily_scans_used,
    'monthly_used', v_row.monthly_scans_used,
    'plan_tier', v_effective_plan,
    'is_unlimited', v_is_unlimited,
    'reset_at', v_reset_at
  );
end;
$$;

-- Restrict consume_scan_quota to service_role only (called by Edge Functions)
revoke all on function public.consume_scan_quota(text, uuid, text) from public, anon, authenticated;
grant execute on function public.consume_scan_quota(text, uuid, text) to service_role;

grant execute on function public.get_scan_quota(text, text) to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 6. Private Storage Bucket for Optional Scan Images
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('scan-images', 'scan-images', false)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Users can read own scan images.'
  ) then
    create policy "Users can read own scan images."
      on storage.objects for select
      to authenticated
      using (bucket_id = 'scan-images' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Users can delete own scan images.'
  ) then
    create policy "Users can delete own scan images."
      on storage.objects for delete
      to authenticated
      using (bucket_id = 'scan-images' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end
$$;
