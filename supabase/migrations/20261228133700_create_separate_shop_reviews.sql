create table if not exists public.shop_reviews (
 id uuid primary key default gen_random_uuid(),
 product_id uuid null references public.shop_items(id) on delete set null,
 product_title text not null default '',
 name text not null check (char_length(btrim(name)) between 1 and 60),
 rating smallint not null check (rating between 1 and 5),
 message text not null check (char_length(btrim(message)) between 5 and 600),
 approved boolean not null default false,
 created_at timestamptz not null default now()
);
create index if not exists shop_reviews_public_recent_idx on public.shop_reviews (created_at desc) where approved = true;
create index if not exists shop_reviews_moderation_idx on public.shop_reviews (approved, created_at desc);
alter table public.shop_reviews enable row level security;
revoke all on table public.shop_reviews from anon, authenticated;
grant all on table public.shop_reviews to service_role;
comment on table public.shop_reviews is 'Customer/shopper reviews. Kept separate from public.reviews, which stores feedback about the portfolio owner and website.';
