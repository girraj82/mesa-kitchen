begin;
create schema if not exists mesa;
create table if not exists mesa.orders (
 id uuid primary key default gen_random_uuid(),
 owner bytea not null,
 created timestamptz not null default now(),
 items jsonb not null,
 total integer not null,
 seat integer not null check (seat between 1 and 20)
);
alter table mesa.orders enable row level security;
create index if not exists receipt_lookup on mesa.orders(owner,created desc);

create or replace function public.mesa_orders(guest uuid, cart jsonb default null, table_no integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 prices int[] := array[12,15,12,13,11,11,14,9,14,15,14,12,14,12,12,12,17,11,7,5,5,5,5,5,5,9,5,5,10,7,5,4,4,4,5,4,5,5,5,5,3,3];
 token bytea := sha256(uuid_send(guest));
 amount integer := 0;
 line record;
begin
 if guest is null then raise exception 'Guest required'; end if;
 if cart is not null then
  if table_no is null or table_no not between 1 and 20 or jsonb_typeof(cart) <> 'object'
     or cart = '{}'::jsonb or length(cart::text)>4096 then
    raise exception 'Invalid order';
  end if;
  for line in select * from jsonb_each(cart) loop
   if line.key !~ '^(0|[1-9][0-9]?)$' or jsonb_typeof(line.value) <> 'number'
      or line.value::text !~ '^([1-9]|1[0-9]|20)$' then raise exception 'Invalid item'; end if;
   if line.key::int >= cardinality(prices) then raise exception 'Unknown dish'; end if;
   amount := amount + prices[line.key::int+1] * line.value::int;
  end loop;
  perform pg_advisory_xact_lock(hashtext(guest::text));
  if (select count(*) from mesa.orders where owner=token and created > now()-interval '1 minute') >= 10
    then raise exception 'Try again in a minute'; end if;
  insert into mesa.orders(owner,items,total,seat) values(token,cart,amount,table_no);
 end if;
 return (select coalesce(jsonb_agg(r order by r.created desc),'[]'::jsonb) from
   (select left(id::text,6) as id,created,items,total,seat from mesa.orders
    where owner=token order by created desc limit 30) r);
end;
$$;
revoke all on function public.mesa_orders(uuid,jsonb,integer) from public,authenticated,anon;
grant execute on function public.mesa_orders(uuid,jsonb,integer) to anon;
commit;
