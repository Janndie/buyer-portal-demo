-- Isolated teaching database only. Never seed real customers into these tables.
begin;
create table if not exists public.portal_demo_orders (
  number text primary key check (number = '853933'),
  payment_status text not null check (payment_status in ('unpaid','paid')),
  currency text not null check (currency = 'RUB'),
  payer jsonb not null check ((payer->>'isFictional') is not distinct from 'true'),
  invoice jsonb not null check ((invoice->>'isTraining') is not distinct from 'true'),
  invoice_items jsonb not null,
  processing_note text not null
);
create table if not exists public.portal_demo_items (
  order_number text not null references public.portal_demo_orders(number) on delete cascade,
  id integer not null check (id > 0),
  client_name text not null,
  supplier_name text,
  supplier_sku text,
  quantity integer not null check (quantity > 0),
  unit text not null,
  unit_price_kopecks bigint check (unit_price_kopecks >= 0),
  line_total_kopecks bigint generated always as (quantity::bigint * unit_price_kopecks) stored,
  shipping_eta text,
  status text not null check (status in ('matched','pending')),
  primary key (order_number, id),
  constraint coherent_offer check (
    (status = 'matched' and supplier_name is not null and unit_price_kopecks is not null)
    or (status = 'pending' and supplier_name is null and supplier_sku is null and unit_price_kopecks is null and shipping_eta is null)
  )
);
alter table public.portal_demo_orders enable row level security;
alter table public.portal_demo_items enable row level security;
revoke all on public.portal_demo_orders, public.portal_demo_items from public, anon, authenticated;
grant select on public.portal_demo_orders, public.portal_demo_items to anon, authenticated;
create policy "read isolated fictional order" on public.portal_demo_orders for select to anon, authenticated
  using (number = '853933' and payer->>'isFictional' = 'true');
create policy "read isolated fictional items" on public.portal_demo_items for select to anon, authenticated
  using (exists (select 1 from public.portal_demo_orders o where o.number = order_number));

-- Security invoker: API reads obey table grants and RLS.
create or replace function public.get_demo_order(p_number text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with item_rows as (
    select i.*, jsonb_build_object(
      'id',i.id,'clientName',i.client_name,'supplierName',i.supplier_name,
      'supplierSku',i.supplier_sku,'quantity',i.quantity,'unit',i.unit,
      'unitPriceKopecks',i.unit_price_kopecks,'lineTotalKopecks',i.line_total_kopecks,
      'shippingEta',i.shipping_eta,'status',i.status
    ) as item
    from public.portal_demo_items i where i.order_number = p_number
  ), summarized as (
    select coalesce(jsonb_agg(item order by id),'[]'::jsonb) as items,
      coalesce(jsonb_agg(item order by id) filter (where status='matched'),'[]'::jsonb) as matched_items,
      count(*)::integer as total_count,
      count(*) filter (where status='matched') as matched_count,
      coalesce(sum(line_total_kopecks) filter (where status='matched'),0) as total
    from item_rows
  )
  select jsonb_build_object(
    'number',o.number,'paymentStatus',o.payment_status,'currency',o.currency,
    'payer',o.payer,'processingNote',o.processing_note,
    'processedCount',s.matched_count,'totalCount',s.total_count,'totalKopecks',s.total,
    'items',s.items,
    'invoice',case when s.matched_items=o.invoice_items then o.invoice else null end
  )
  from public.portal_demo_orders o cross join summarized s
  where o.number=p_number;
$$;
revoke all on function public.get_demo_order(text) from public;
grant execute on function public.get_demo_order(text) to anon, authenticated;

-- Only these demo tables are published. Clients cannot write to either table.
do $$ begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='portal_demo_orders') then
      alter publication supabase_realtime add table public.portal_demo_orders;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='portal_demo_items') then
      alter publication supabase_realtime add table public.portal_demo_items;
    end if;
  end if;
end $$;
commit;
