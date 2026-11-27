create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null
    check (char_length(btrim(customer_name)) between 1 and 100),
  phone text not null
    check (char_length(btrim(phone)) between 7 and 30),
  delivery_address text,
  order_type text not null
    check (order_type in ('delivery', 'pickup')),
  items jsonb not null
    check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total = subtotal + delivery_fee),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint delivery_requires_address
    check (
      (order_type = 'delivery' and nullif(btrim(delivery_address), '') is not null)
      or (order_type = 'pickup' and delivery_address is null)
    )
);

alter table public.orders enable row level security;

grant insert on table public.orders to anon, authenticated;

drop policy if exists "Customers can create orders" on public.orders;
create policy "Customers can create orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (status = 'pending');
