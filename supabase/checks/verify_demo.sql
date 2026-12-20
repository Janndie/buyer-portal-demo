-- Run after initial migration/seed from SQL Editor. Read-only assertions.
do $$
declare snapshot jsonb;
begin
  snapshot := public.get_demo_order('853933');
  if (snapshot->>'totalKopecks')::bigint <> 13178600 or
     (snapshot->>'processedCount')::int <> 9 or (snapshot->>'totalCount')::int <> 10 or
     snapshot->'invoice' is null or snapshot->'invoice' = 'null'::jsonb then
    raise exception 'Unexpected seed totals or invoice';
  end if;
  if public.get_demo_order('NOT-DEMO') is not null then
    raise exception 'Unexpected additional demo order';
  end if;
  if has_table_privilege('anon','public.portal_demo_orders','UPDATE') or
     has_table_privilege('anon','public.portal_demo_items','INSERT') or
     has_table_privilege('anon','public.portal_demo_items','DELETE') or
     has_table_privilege('authenticated','public.portal_demo_orders','UPDATE') then
    raise exception 'Forbidden client write permission exists';
  end if;
end $$;
