const supabaseUrl = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const supabaseSecretKey = (process.env.SUPABASE_SECRET_KEY || "").trim();
const requestTimeoutMs = 10_000;

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseSecretKey);
}

async function readTable(table, select, order) {
  const endpoint = new URL(`/rest/v1/${table}`, `${supabaseUrl}/`);
  endpoint.searchParams.set("select", select);
  endpoint.searchParams.set("is_active", "eq.true");
  endpoint.searchParams.set("order", order);

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      apikey: supabaseSecretKey,
      Accept: "application/json"
    },
    signal: AbortSignal.timeout(requestTimeoutMs)
  });

  if (!response.ok) {
    throw new Error(`Supabase gaf HTTP ${response.status} terug voor ${table}.`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error(`Supabase gaf geen lijst terug voor ${table}.`);
  }

  return rows;
}

export async function fetchKitchenLocations() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is nog niet geconfigureerd.");
  }

  const [areas, equipment, storageLocations] = await Promise.all([
    readTable(
      "kitchen_areas",
      "id,code,name,description,parent_area_id,sort_order",
      "sort_order.asc,code.asc"
    ),
    readTable(
      "kitchen_equipment",
      "id,area_id,code,name,equipment_type,notes,temperature_min_c,temperature_max_c,haccp_monitoring_enabled",
      "code.asc"
    ),
    readTable(
      "storage_locations",
      "id,area_id,equipment_id,parent_location_id,code,name,description,shelf_label,sort_order",
      "sort_order.asc,code.asc"
    )
  ]);

  return { areas, equipment, storageLocations };
}
