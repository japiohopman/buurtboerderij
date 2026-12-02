-- Weekly menu and soup suggestion modules.

create table public.weekly_menus (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  title text not null default 'Weekmenu',
  menu_status text not null default 'draft' check (menu_status in ('draft','published','archived')),
  notes text,
  created_by_label text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (week_start),
  constraint weekly_menus_title_not_blank check (length(btrim(title)) > 0),
  constraint weekly_menus_week_starts_monday check (extract(isodow from week_start) = 1)
);

create table public.weekly_menu_items (
  id uuid primary key default gen_random_uuid(),
  weekly_menu_id uuid not null references public.weekly_menus(id) on delete cascade,
  service_date date not null,
  service_slot text not null default 'lunch' check (service_slot in ('lunch','snacks','dinner','bakery','other')),
  recipe_id uuid references public.recipes(id) on delete set null,
  display_name text,
  description text,
  price numeric(10,2),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint weekly_menu_items_name_or_recipe check (recipe_id is not null or (display_name is not null and length(btrim(display_name)) > 0)),
  constraint weekly_menu_items_price_non_negative check (price is null or price >= 0)
);

create table public.soup_suggestions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  suggested_by_label text,
  linked_recipe_id uuid references public.recipes(id) on delete set null,
  idea_status text not null default 'suggested' check (idea_status in ('suggested','shortlisted','selected','not_this_week','archived')),
  selected_for_week date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint soup_suggestions_title_not_blank check (length(btrim(title)) > 0)
);

create index weekly_menu_items_menu_date_idx on public.weekly_menu_items(weekly_menu_id, service_date, service_slot, sort_order);
create index soup_suggestions_status_idx on public.soup_suggestions(idea_status, created_at desc);

create trigger weekly_menus_set_updated_at before update on public.weekly_menus
for each row execute function private.set_updated_at();

create trigger weekly_menu_items_set_updated_at before update on public.weekly_menu_items
for each row execute function private.set_updated_at();

create trigger soup_suggestions_set_updated_at before update on public.soup_suggestions
for each row execute function private.set_updated_at();

revoke all on table public.weekly_menus from public, anon, authenticated;
revoke all on table public.weekly_menu_items from public, anon, authenticated;
revoke all on table public.soup_suggestions from public, anon, authenticated;

grant select, insert, update, delete on table public.weekly_menus to service_role;
grant select, insert, update, delete on table public.weekly_menu_items to service_role;
grant select, insert, update, delete on table public.soup_suggestions to service_role;

alter table public.weekly_menus enable row level security;
alter table public.weekly_menu_items enable row level security;
alter table public.soup_suggestions enable row level security;
