-- Supabase Schema for ScanHerb

-- Create profiles table
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  user_profile jsonb,
  history_data jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table profiles enable row level security;

-- Create policies
create policy "Users can view own profile."
  on profiles for select
  using ( auth.uid() = id );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );
