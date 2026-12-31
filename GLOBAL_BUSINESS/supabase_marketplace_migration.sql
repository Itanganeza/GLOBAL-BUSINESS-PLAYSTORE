-- GLOBAL BUSINESS shared worldwide marketplace listings (safe additive migration)
-- Run once in Supabase SQL Editor. Does not replace or delete existing tables/data.
create table if not exists public.gb_marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 180),
  description text not null default '',
  category text not null default 'Other',
  item_type text not null default 'Product',
  price numeric(20,4) not null default 0 check (price >= 0),
  currency text not null default 'BIF' check (char_length(currency) = 3),
  stock integer not null default 0 check (stock >= 0),
  country text not null default 'BI',
  seller_name text not null default 'Seller',
  delivery_method text not null default 'Seller arranges delivery',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists gb_marketplace_active_created_idx on public.gb_marketplace_listings (is_active, created_at desc);
create index if not exists gb_marketplace_seller_idx on public.gb_marketplace_listings (seller_id);
alter table public.gb_marketplace_listings enable row level security;
drop policy if exists "Anyone can browse active GLOBAL BUSINESS listings" on public.gb_marketplace_listings;
create policy "Anyone can browse active GLOBAL BUSINESS listings" on public.gb_marketplace_listings for select using (is_active = true or auth.uid() = seller_id);
drop policy if exists "Sellers can publish own GLOBAL BUSINESS listings" on public.gb_marketplace_listings;
create policy "Sellers can publish own GLOBAL BUSINESS listings" on public.gb_marketplace_listings for insert to authenticated with check (auth.uid() = seller_id);
drop policy if exists "Sellers can update own GLOBAL BUSINESS listings" on public.gb_marketplace_listings;
create policy "Sellers can update own GLOBAL BUSINESS listings" on public.gb_marketplace_listings for update to authenticated using (auth.uid() = seller_id) with check (auth.uid() = seller_id);
drop policy if exists "Sellers can delete own GLOBAL BUSINESS listings" on public.gb_marketplace_listings;
create policy "Sellers can delete own GLOBAL BUSINESS listings" on public.gb_marketplace_listings for delete to authenticated using (auth.uid() = seller_id);
grant select on public.gb_marketplace_listings to anon, authenticated;
grant insert, update, delete on public.gb_marketplace_listings to authenticated;
