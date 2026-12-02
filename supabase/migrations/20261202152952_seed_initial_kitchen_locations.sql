do $$
declare
  kitchen_area_id uuid;
  service_area_id uuid;
  storeroom_area_id uuid;
  bar_area_id uuid;
  freezer_id uuid;
  prep_fridge_id uuid;
  service_fridge_id uuid;
  prep_bench_id uuid;
begin
  insert into public.kitchen_areas (code, name, description, sort_order)
  values ('KEUKEN', 'Keuken', 'Keukenruimte met vriezer, prep-koelkast en koelwerkbank.', 10)
  on conflict (code) do update set name = excluded.name, description = excluded.description, is_active = true
  returning id into kitchen_area_id;

  insert into public.kitchen_areas (code, name, description, sort_order)
  values ('BEDIENING', 'Bediening', 'Ruimte voor de voorkant, met brood, taarten en een aparte opslag voor droogwaren.', 20)
  on conflict (code) do update set name = excluded.name, description = excluded.description, is_active = true
  returning id into service_area_id;

  insert into public.kitchen_areas (parent_area_id, code, name, description, sort_order)
  values (service_area_id, 'MAGAZIJN', 'Magazijn', 'Droogwarenmagazijn. De volledige inventaris volgt nog.', 10)
  on conflict (code) do update set parent_area_id = excluded.parent_area_id, name = excluded.name, description = excluded.description, is_active = true
  returning id into storeroom_area_id;

  insert into public.kitchen_areas (parent_area_id, code, name, description, sort_order)
  values (service_area_id, 'BAR', 'Bar', 'Fruitvoorraad voor de bar; exacte vakindeling nog te bepalen.', 20)
  on conflict (code) do update set parent_area_id = excluded.parent_area_id, name = excluded.name, description = excluded.description, is_active = true
  returning id into bar_area_id;

  insert into public.kitchen_equipment (area_id, code, name, equipment_type, haccp_monitoring_enabled, notes)
  values (kitchen_area_id, 'V1', 'Vriezer', 'freezer', false, 'Voornamelijk bittergarnituur en back-up soep in vacuümzakken.')
  on conflict (code) do update set area_id = excluded.area_id, name = excluded.name, equipment_type = excluded.equipment_type, notes = excluded.notes, is_active = true
  returning id into freezer_id;

  insert into public.kitchen_equipment (area_id, code, name, equipment_type, haccp_monitoring_enabled, notes)
  values (kitchen_area_id, 'K1', 'Koelkast prep', 'refrigerator', false, 'Prep-koelkast; zuivel bovenin, daarnaast groenten en vlees. Exacte plankindeling nog te controleren.')
  on conflict (code) do update set area_id = excluded.area_id, name = excluded.name, equipment_type = excluded.equipment_type, notes = excluded.notes, is_active = true
  returning id into prep_fridge_id;

  insert into public.kitchen_equipment (area_id, code, name, equipment_type, haccp_monitoring_enabled, notes)
  values (service_area_id, 'K2', 'Koelkast bediening', 'refrigerator', false, 'Koeling voor de voorkant; hier staan ook brood en taarten.')
  on conflict (code) do update set area_id = excluded.area_id, name = excluded.name, equipment_type = excluded.equipment_type, notes = excluded.notes, is_active = true
  returning id into service_fridge_id;

  insert into public.kitchen_equipment (area_id, code, name, equipment_type, haccp_monitoring_enabled, notes)
  values (kitchen_area_id, 'KWB1', 'Koelwerkbank', 'refrigerated_workbench', false, 'Koelwerkbank met voorbereide producten voor de mise-en-place.')
  on conflict (code) do update set area_id = excluded.area_id, name = excluded.name, equipment_type = excluded.equipment_type, notes = excluded.notes, is_active = true
  returning id into prep_bench_id;

  insert into public.storage_locations (area_id, equipment_id, code, name, description, shelf_label, sort_order)
  values
    (kitchen_area_id, freezer_id, 'V1-BITTERGARNITUUR', 'Bittergarnituur', 'Voornaamste vriezerinhoud.', 'V1', 10),
    (kitchen_area_id, freezer_id, 'V1-SOEP-BACKUP', 'Soep – back-up', 'Soep in vacuümzakken als back-up.', 'V1', 20),
    (kitchen_area_id, prep_fridge_id, 'K1-ZUIVEL-BOVEN', 'Zuivel bovenin', 'Zuivel wordt bovenin bewaard.', 'Bovenin', 10),
    (kitchen_area_id, prep_fridge_id, 'K1-GROENTEN', 'Groenten', 'Groenten voor de prep.', null, 20),
    (kitchen_area_id, prep_fridge_id, 'K1-VLEES', 'Vlees', 'Vlees voor de prep.', null, 30),
    (service_area_id, service_fridge_id, 'K2-BROOD', 'Brood', 'Brood voor de bediening.', null, 10),
    (service_area_id, service_fridge_id, 'K2-TAARTEN', 'Taarten', 'Zelfgemaakte taarten voor de bediening.', null, 20),
    (storeroom_area_id, null, 'M1-DROOGWAREN', 'Droogwaren', 'Onder andere kikkererwten, bloem, ketchup en kruiden. Inventaris nog niet compleet.', null, 10),
    (bar_area_id, null, 'BAR-FRUIT', 'Fruitvoorraad', 'Sinaasappels en overig fruit voor de bar; exacte opslagindeling nog te bepalen.', null, 10),
    (kitchen_area_id, prep_bench_id, 'KWB1-BEREIDINGEN', 'Bereide producten', 'Onder andere gegrilde groenten, hummus, pesto en tomatensalsa. Recepten en houdbaarheid worden afzonderlijk gecontroleerd.', null, 10)
  on conflict (code) do update
    set area_id = excluded.area_id,
        equipment_id = excluded.equipment_id,
        name = excluded.name,
        description = excluded.description,
        shelf_label = excluded.shelf_label,
        is_active = true;
end;
$$;
