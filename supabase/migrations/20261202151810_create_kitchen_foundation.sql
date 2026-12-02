-- Buurtboerderij kitchen foundation.
-- Application access is server-side only. Browser roles receive no schema/table rights.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table public.kitchen_areas (
  id uuid primary key default gen_random_uuid(),
  parent_area_id uuid references public.kitchen_areas(id) on delete set null,
  code text unique,
  name text not null,
  description text,
  floorplan_asset_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint kitchen_areas_name_not_blank check (length(btrim(name)) > 0)
);

create table public.kitchen_equipment (
  id uuid primary key default gen_random_uuid(),
  area_id uuid references public.kitchen_areas(id) on delete set null,
  code text not null unique,
  name text not null,
  equipment_type text not null check (equipment_type in ('refrigerator','freezer','refrigerated_workbench','oven','fryer','dishwasher','other')),
  manufacturer text,
  model text,
  svg_element_id text,
  temperature_min_c numeric(5,2),
  temperature_max_c numeric(5,2),
  temperature_check_interval_minutes integer,
  haccp_monitoring_enabled boolean not null default false,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint kitchen_equipment_name_not_blank check (length(btrim(name)) > 0),
  constraint kitchen_equipment_temperature_range check (temperature_min_c is null or temperature_max_c is null or temperature_min_c <= temperature_max_c),
  constraint kitchen_equipment_check_interval_positive check (temperature_check_interval_minutes is null or temperature_check_interval_minutes > 0)
);

create table public.storage_locations (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references public.kitchen_areas(id) on delete restrict,
  equipment_id uuid references public.kitchen_equipment(id) on delete set null,
  parent_location_id uuid references public.storage_locations(id) on delete set null,
  code text unique,
  name text not null,
  description text,
  shelf_label text,
  svg_element_id text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint storage_locations_name_not_blank check (length(btrim(name)) > 0)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  product_category text not null default 'other' check (product_category in ('produce','dairy','meat','fish','frozen','dry_goods','prepared','bakery','drinks','packaging','cleaning','other')),
  base_unit text not null default 'stuk',
  default_storage_location_id uuid references public.storage_locations(id) on delete set null,
  minimum_stock numeric(12,3),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_not_blank check (length(btrim(name)) > 0),
  constraint products_base_unit_not_blank check (length(btrim(base_unit)) > 0),
  constraint products_minimum_stock_non_negative check (minimum_stock is null or minimum_stock >= 0)
);

create table public.product_batches (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  storage_location_id uuid references public.storage_locations(id) on delete set null,
  supplier_name text,
  lot_number text,
  received_at timestamptz,
  opened_at timestamptz,
  prepared_at timestamptz,
  frozen_at timestamptz,
  thawed_at timestamptz,
  use_by_date date,
  quantity numeric(12,3),
  quantity_unit text,
  batch_status text not null default 'in_stock' check (batch_status in ('in_stock','opened','prepared','frozen','thawed','used_up','discarded')),
  recorded_by_label text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_batches_quantity_non_negative check (quantity is null or quantity >= 0),
  constraint product_batches_thaw_after_freeze check (frozen_at is null or thawed_at is null or thawed_at >= frozen_at)
);

create table public.allergens (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null unique,
  details text,
  legal_reference text not null default 'Verordening (EU) nr. 1169/2011, bijlage II',
  sort_order smallint not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.product_allergens (
  product_id uuid not null references public.products(id) on delete cascade,
  allergen_id uuid not null references public.allergens(id) on delete restrict,
  presence text not null check (presence in ('contains','may_contain')),
  verification_status text not null default 'not_reviewed' check (verification_status in ('not_reviewed','verified','needs_review')),
  source_reference text,
  checked_by_label text,
  checked_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (product_id, allergen_id),
  constraint product_allergens_verified_needs_checker check (verification_status <> 'verified' or (checked_by_label is not null and checked_at is not null))
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  recipe_type text not null check (recipe_type in ('dish','preparation','bakery')),
  category text,
  description text,
  yield_quantity numeric(12,3),
  yield_unit text,
  preparation_minutes integer,
  resting_minutes integer,
  baking_minutes integer,
  photo_path text,
  storage_location_id uuid references public.storage_locations(id) on delete set null,
  recipe_status text not null default 'draft' check (recipe_status in ('draft','in_review','active','archived')),
  allergen_review_status text not null default 'not_reviewed' check (allergen_review_status in ('not_reviewed','verified','needs_review')),
  allergen_reviewed_by_label text,
  allergen_reviewed_at timestamptz,
  food_safety_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recipes_name_not_blank check (length(btrim(name)) > 0),
  constraint recipes_yield_non_negative check (yield_quantity is null or yield_quantity >= 0),
  constraint recipes_times_non_negative check ((preparation_minutes is null or preparation_minutes >= 0) and (resting_minutes is null or resting_minutes >= 0) and (baking_minutes is null or baking_minutes >= 0)),
  constraint recipes_verified_needs_checker check (allergen_review_status <> 'verified' or (allergen_reviewed_by_label is not null and allergen_reviewed_at is not null))
);

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  product_id uuid references public.products(id) on delete restrict,
  component_recipe_id uuid references public.recipes(id) on delete restrict,
  quantity numeric(12,3),
  unit text,
  preparation_note text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint recipe_ingredients_exactly_one_source check ((product_id is not null and component_recipe_id is null) or (product_id is null and component_recipe_id is not null)),
  constraint recipe_ingredients_quantity_non_negative check (quantity is null or quantity >= 0)
);

create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  step_number integer not null,
  title text,
  instructions text not null,
  photo_path text,
  equipment_id uuid references public.kitchen_equipment(id) on delete set null,
  expected_minutes integer,
  attention_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recipe_id, step_number),
  constraint recipe_steps_number_positive check (step_number > 0),
  constraint recipe_steps_instructions_not_blank check (length(btrim(instructions)) > 0),
  constraint recipe_steps_expected_minutes_non_negative check (expected_minutes is null or expected_minutes >= 0)
);

create table public.recipe_allergens (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  allergen_id uuid not null references public.allergens(id) on delete restrict,
  presence text not null check (presence in ('contains','may_contain')),
  verification_status text not null default 'not_reviewed' check (verification_status in ('not_reviewed','verified','needs_review')),
  source_reference text,
  checked_by_label text,
  checked_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (recipe_id, allergen_id),
  constraint recipe_allergens_verified_needs_checker check (verification_status <> 'verified' or (checked_by_label is not null and checked_at is not null))
);

create table public.kitchen_board_items (
  id uuid primary key default gen_random_uuid(),
  item_type text not null default 'task' check (item_type in ('task','low_stock')),
  title text not null,
  description text,
  product_id uuid references public.products(id) on delete set null,
  item_status text not null default 'open' check (item_status in ('open','in_progress','done')),
  created_by_label text,
  assigned_to_label text,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint kitchen_board_items_title_not_blank check (length(btrim(title)) > 0)
);

create table public.mep_templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  area_id uuid references public.kitchen_areas(id) on delete set null,
  recipe_id uuid references public.recipes(id) on delete set null,
  frequency text not null default 'daily' check (frequency in ('daily','weekly','on_demand')),
  lead_days integer not null default 0,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mep_templates_title_not_blank check (length(btrim(title)) > 0),
  constraint mep_templates_lead_days_non_negative check (lead_days >= 0)
);

create table public.mep_runs (
  id uuid primary key default gen_random_uuid(),
  service_date date not null default current_date,
  title text not null default 'Mise-en-place',
  run_status text not null default 'open' check (run_status in ('open','in_progress','completed')),
  created_by_label text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  constraint mep_runs_title_not_blank check (length(btrim(title)) > 0),
  constraint mep_runs_maximum_seven_days check (expires_at <= created_at + interval '7 days')
);

create table public.mep_tasks (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.mep_runs(id) on delete cascade,
  template_id uuid references public.mep_templates(id) on delete set null,
  title text not null,
  description text,
  area_id uuid references public.kitchen_areas(id) on delete set null,
  recipe_id uuid references public.recipes(id) on delete set null,
  task_status text not null default 'open' check (task_status in ('open','in_progress','done')),
  sort_order integer not null default 0,
  assigned_to_label text,
  completed_by_label text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mep_tasks_title_not_blank check (length(btrim(title)) > 0)
);

create table public.haccp_records (
  id uuid primary key default gen_random_uuid(),
  record_type text not null check (record_type in ('equipment_temperature','goods_receiving','cooling','storage_check','cleaning','disinfection','product_label','other')),
  equipment_id uuid references public.kitchen_equipment(id) on delete restrict,
  product_batch_id uuid references public.product_batches(id) on delete restrict,
  recorded_at timestamptz not null default now(),
  recorded_by_label text not null,
  measured_value numeric(10,3),
  measurement_unit text,
  expected_min numeric(10,3),
  expected_max numeric(10,3),
  result_status text not null check (result_status in ('pass','deviation','not_applicable')),
  details text,
  corrective_action text,
  created_at timestamptz not null default now(),
  constraint haccp_records_performer_not_blank check (length(btrim(recorded_by_label)) > 0),
  constraint haccp_records_temperature_has_equipment check (record_type <> 'equipment_temperature' or equipment_id is not null),
  constraint haccp_records_expected_range check (expected_min is null or expected_max is null or expected_min <= expected_max)
);

create table public.haccp_corrections (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.haccp_records(id) on delete restrict,
  correction_reason text not null,
  corrected_fields jsonb not null,
  corrected_by_label text not null,
  corrected_at timestamptz not null default now(),
  constraint haccp_corrections_reason_not_blank check (length(btrim(correction_reason)) > 0),
  constraint haccp_corrections_performer_not_blank check (length(btrim(corrected_by_label)) > 0)
);

create table public.data_retention_policies (
  id uuid primary key default gen_random_uuid(),
  data_type text not null unique,
  retention_interval interval,
  automatic_delete boolean not null default false,
  requires_manual_review boolean not null default true,
  policy_note text,
  updated_at timestamptz not null default now()
);

create index kitchen_equipment_area_idx on public.kitchen_equipment(area_id);
create index storage_locations_area_idx on public.storage_locations(area_id);
create index storage_locations_equipment_idx on public.storage_locations(equipment_id);
create index products_category_idx on public.products(product_category);
create index product_batches_product_status_idx on public.product_batches(product_id, batch_status);
create index product_batches_use_by_idx on public.product_batches(use_by_date);
create index recipe_ingredients_recipe_idx on public.recipe_ingredients(recipe_id, sort_order);
create index recipe_steps_recipe_idx on public.recipe_steps(recipe_id, step_number);
create index kitchen_board_items_status_idx on public.kitchen_board_items(item_status, created_at desc);
create index mep_runs_expiration_idx on public.mep_runs(expires_at);
create index mep_tasks_run_status_idx on public.mep_tasks(run_id, task_status, sort_order);
create index haccp_records_recorded_at_idx on public.haccp_records(recorded_at desc);
create index haccp_records_equipment_idx on public.haccp_records(equipment_id, recorded_at desc);
create index haccp_corrections_record_idx on public.haccp_corrections(record_id, corrected_at desc);

create or replace function private.set_updated_at()
returns trigger language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array['kitchen_areas','kitchen_equipment','storage_locations','products','product_batches','product_allergens','recipes','recipe_steps','recipe_allergens','kitchen_board_items','mep_templates','mep_runs','mep_tasks','data_retention_policies']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function private.set_updated_at()', table_name || '_set_updated_at', table_name);
  end loop;
end;
$$;

create or replace function private.reject_haccp_mutation()
returns trigger language plpgsql
set search_path = pg_catalog
as $$
begin
  raise exception 'HACCP records and corrections are append-only. Add a correction instead of updating or deleting.';
end;
$$;

create trigger haccp_records_append_only before update or delete on public.haccp_records
for each row execute function private.reject_haccp_mutation();

create trigger haccp_corrections_append_only before update or delete on public.haccp_corrections
for each row execute function private.reject_haccp_mutation();

revoke all on function private.set_updated_at() from public, anon, authenticated;
revoke all on function private.reject_haccp_mutation() from public, anon, authenticated;

insert into public.allergens (code, name, details, sort_order)
values
  ('gluten_cereals', 'Glutenbevattende granen', 'Onder meer tarwe, rogge, gerst, haver, spelt en khorasantarwe.', 1),
  ('crustaceans', 'Schaaldieren', 'Schaaldieren en producten op basis van schaaldieren.', 2),
  ('eggs', 'Eieren', 'Eieren en producten op basis van eieren.', 3),
  ('fish', 'Vis', 'Vis en producten op basis van vis, met wettelijke uitzonderingen.', 4),
  ('peanuts', 'Aardnoten (pinda’s)', 'Aardnoten en producten op basis van aardnoten.', 5),
  ('soybeans', 'Soja', 'Soja en producten op basis van soja, met wettelijke uitzonderingen.', 6),
  ('milk_lactose', 'Melk (inclusief lactose)', 'Melk en producten op basis van melk, met wettelijke uitzonderingen.', 7),
  ('nuts', 'Noten', 'Amandelen, hazelnoten, walnoten, cashewnoten, pecannoten, paranoten, pistachenoten en macadamianoten.', 8),
  ('celery', 'Selderij', 'Selderij en producten op basis van selderij.', 9),
  ('mustard', 'Mosterd', 'Mosterd en producten op basis van mosterd.', 10),
  ('sesame', 'Sesamzaad', 'Sesamzaad en producten op basis van sesamzaad.', 11),
  ('sulphites', 'Zwaveldioxide en sulfieten', 'Boven de wettelijke drempel van 10 mg/kg of 10 mg/l, uitgedrukt als SO2.', 12),
  ('lupin', 'Lupine', 'Lupine en producten op basis van lupine.', 13),
  ('molluscs', 'Weekdieren', 'Weekdieren en producten op basis van weekdieren.', 14)
on conflict (code) do nothing;

insert into public.data_retention_policies (data_type, retention_interval, automatic_delete, requires_manual_review, policy_note)
values
  ('mep_runs', interval '7 days', true, false, 'MEP-runs verlopen uiterlijk zeven dagen na aanmaak; taken worden via cascade verwijderd.'),
  ('mep_tasks', interval '7 days', true, false, 'MEP-taken volgen de bewaartermijn van hun run.'),
  ('kitchen_board_items', null, false, true, 'Handmatig wissen per item of met een expliciet bevestigde wis-het-hele-bord actie.'),
  ('haccp_records', interval '24 months', false, true, 'Voorlopige interne standaard. Geen automatische verwijdering totdat de termijn per registratietype officieel is gevalideerd.'),
  ('haccp_corrections', interval '24 months', false, true, 'Samen met de oorspronkelijke registratie bewaren; correcties zijn append-only.')
on conflict (data_type) do nothing;

create or replace function private.cleanup_expired_mep_runs()
returns integer
language plpgsql
set search_path = pg_catalog, public
as $$
declare removed_count integer;
begin
  delete from public.mep_runs where expires_at <= now();
  get diagnostics removed_count = row_count;
  return removed_count;
end;
$$;

revoke all on function private.cleanup_expired_mep_runs() from public, anon, authenticated;
grant execute on function private.cleanup_expired_mep_runs() to service_role;

create extension if not exists pg_cron;
select cron.schedule('buurtboerderij-expire-mep', '17 3 * * *', 'select private.cleanup_expired_mep_runs();');

revoke all on schema public from public, anon, authenticated;
grant usage on schema public to service_role;
revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all sequences in schema public from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

alter default privileges for role postgres in schema public revoke all on tables from public, anon, authenticated;
alter default privileges for role postgres in schema public grant all on tables to service_role;
alter default privileges for role postgres in schema public revoke all on sequences from public, anon, authenticated;
alter default privileges for role postgres in schema public grant all on sequences to service_role;

do $$
declare table_name text;
begin
  foreach table_name in array array['kitchen_areas','kitchen_equipment','storage_locations','products','product_batches','allergens','product_allergens','recipes','recipe_ingredients','recipe_steps','recipe_allergens','kitchen_board_items','mep_templates','mep_runs','mep_tasks','haccp_records','haccp_corrections','data_retention_policies']
  loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end;
$$;
