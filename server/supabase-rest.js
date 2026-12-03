const requestTimeoutMs = 10_000;
const BOARD_ITEM_SELECT_FIELDS = "id,item_type,title,description,product_id,item_status,created_by_label,created_at,updated_at,completed_at";

export function createSupabaseRest(configuration = {}) {
  function readCredentials() {
    return {
      supabaseUrl: String(configuration.SUPABASE_URL || "").trim().replace(/\/+$/, ""),
      supabaseSecretKey: String(configuration.SUPABASE_SECRET_KEY || "").trim()
    };
  }

  function isSupabaseConfigured() {
    const { supabaseUrl, supabaseSecretKey } = readCredentials();
    return Boolean(supabaseUrl && supabaseSecretKey);
  }

  async function requestTable(table, { method = "GET", query = {}, body, prefer } = {}) {
    // Resolve credentials at the time of each request so binding rotations are
    // picked up even when Cloudflare keeps the current isolate warm.
    const { supabaseUrl, supabaseSecretKey } = readCredentials();
    if (!supabaseUrl || !supabaseSecretKey) {
      throw new Error("Supabase is nog niet geconfigureerd.");
    }
    const endpoint = new URL("/rest/v1/" + table, supabaseUrl + "/");
    for (const [key, value] of Object.entries(query)) {
      endpoint.searchParams.set(key, String(value));
    }

    const headers = { apikey: supabaseSecretKey, Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (prefer) headers.Prefer = prefer;

    const response = await fetch(endpoint, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(requestTimeoutMs)
    });

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      throw new Error("Supabase gaf HTTP " + response.status + " terug voor " + table + ": " + details.slice(0, 400));
    }
    if (response.status === 204) return null;

    const responseText = await response.text();
    if (!responseText) return null;
    try {
      return JSON.parse(responseText);
    } catch {
      throw new Error("Supabase gaf ongeldige JSON terug voor " + table + ".");
    }
  }

  async function readActiveTable(table, select, order) {
    const rows = await requestTable(table, {
      query: { select, is_active: "eq.true", order }
    });
    if (!Array.isArray(rows)) throw new Error("Supabase gaf geen lijst terug voor " + table + ".");
    return rows;
  }

  async function fetchKitchenLocations() {
    if (!isSupabaseConfigured()) throw new Error("Supabase is nog niet geconfigureerd.");
    const [areas, equipment, storageLocations] = await Promise.all([
      readActiveTable("kitchen_areas", "id,code,name,description,parent_area_id,sort_order", "sort_order.asc,code.asc"),
      readActiveTable("kitchen_equipment", "id,area_id,code,name,equipment_type,notes,temperature_min_c,temperature_max_c,haccp_monitoring_enabled", "code.asc"),
      readActiveTable("storage_locations", "id,area_id,equipment_id,parent_location_id,code,name,description,shelf_label,sort_order", "sort_order.asc,code.asc")
    ]);
    return { areas, equipment, storageLocations };
  }

  async function fetchKitchenBoard() {
    if (!isSupabaseConfigured()) throw new Error("Supabase is nog niet geconfigureerd.");
    const items = await requestTable("kitchen_board_items", {
      query: {
        select: "BOARD_ITEM_SELECT_FIELDS",
        order: "created_at.desc",
        limit: "500"
      }
    });
    if (!Array.isArray(items)) throw new Error("Supabase gaf geen geldige keukenbordlijst terug.");
    return items;
  }

  async function createKitchenBoardItem({ itemType, title, description = null }) {
    const result = await requestTable("kitchen_board_items", {
      method: "POST",
      query: { select: "BOARD_ITEM_SELECT_FIELDS" },
      body: { item_type: itemType, title, description, item_status: "open" },
      prefer: "return=representation"
    });
    if (!Array.isArray(result) || result.length !== 1) throw new Error("Het nieuwe keukenborditem is niet terugontvangen.");
    return result[0];
  }

  async function updateKitchenBoardItemStatus(id, itemStatus) {
    const result = await requestTable("kitchen_board_items", {
      method: "PATCH",
      query: {
        id: "eq." + id,
        select: "BOARD_ITEM_SELECT_FIELDS"
      },
      body: { item_status: itemStatus, completed_at: itemStatus === "done" ? new Date().toISOString() : null },
      prefer: "return=representation"
    });
    if (!Array.isArray(result) || result.length !== 1) throw new Error("De keukenbordregel kon niet worden bijgewerkt.");
    return result[0];
  }

  async function deleteKitchenBoardItem(id) {
    await requestTable("kitchen_board_items", {
      method: "DELETE", query: { id: "eq." + id }, prefer: "return=minimal"
    });
  }

  async function clearKitchenBoard() {
    await requestTable("kitchen_board_items", {
      method: "DELETE", query: { id: "not.is.null" }, prefer: "return=minimal"
    });
  }

  return {
    isSupabaseConfigured,
    fetchKitchenLocations,
    fetchKitchenBoard,
    createKitchenBoardItem,
    updateKitchenBoardItemStatus,
    deleteKitchenBoardItem,
    clearKitchenBoard
  };
}
