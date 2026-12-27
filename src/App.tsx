import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { demoTasks, mepTasks, recipes, storageLocations, type AppSection, type KitchenTask, type RecipeSummary } from "./data/demoData";
import { Icon, type IconName } from "./components/Icon";
import { AccessGate } from "./components/AccessGate";
import { ToolsOverlay } from "./components/ToolsOverlay";
import type { Tables } from "./lib/supabase/database.types";

type NavigationItem = { id: AppSection | "tools"; label: string; icon: IconName };

const navigation: NavigationItem[] = [
  { id: "today", label: "Vandaag", icon: "home" },
  { id: "board", label: "Keukenbord", icon: "board" },
  { id: "mep", label: "MEP", icon: "chef" },
  { id: "recipes", label: "Recepten", icon: "book" },
  { id: "stock", label: "Voorraad", icon: "stock" },
  { id: "tools", label: "Tools", icon: "calculator" }
];

const titles: Record<AppSection, { title: string; subtitle: string }> = {
  today: { title: "Vandaag", subtitle: "Het overzicht voor de keuken." },
  board: { title: "Keukenbord", subtitle: "Taken en producten die bijna op zijn." },
  mep: { title: "Mise-en-place", subtitle: "Wat moet er voorbereid worden?" },
  recipes: { title: "Recepten", subtitle: "Zoek bereidingen en gerechten op." },
  stock: { title: "Waar staat het?", subtitle: "De bekende opslaglocaties in de keuken." }
};

function SectionButton({ section, active, onSelect, compact = false }: {
  section: (typeof navigation)[number];
  active: boolean;
  onSelect: () => void;
  compact?: boolean;
}) {
  return (
    <button className={`nav-button ${active ? "is-active" : ""} ${compact ? "nav-button-compact" : ""}`}
      type="button" onClick={onSelect} aria-current={active ? "page" : undefined}>
      <Icon name={section.icon} size={21} />
      <span>{section.label}</span>
    </button>
  );
}

function StatusTag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "amber" }) {
  return <span className={`status-tag status-${tone}`}>{children}</span>;
}

function PageIntro({ section }: { section: AppSection }) {
  const page = titles[section];
  return (
    <div className="page-intro">
      <div>
        <p className="eyebrow">BUURTBOERDERIJ · KEUKEN</p>
        <h1>{page.title}</h1>
        <p className="page-subtitle">{page.subtitle}</p>
      </div>
      <div className="profile-mark" aria-label="Buurtboerderij">B</div>
    </div>
  );
}

function DemoNotice() {
  return (
    <div className="demo-notice" role="note">
      <Icon name="info" size={18} />
      <span>Proefopzet: voorbeeldgegevens. Afvinken en toevoegen wordt niet opgeslagen of gedeeld.</span>
    </div>
  );
}

function MetricCard({ label, value, note, icon }: { label: string; value: string; note: string; icon: IconName }) {
  return (
    <div className="metric-card">
      <span className="metric-icon"><Icon name={icon} size={19} /></span>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      <span className="metric-note">{note}</span>
    </div>
  );
}

function TaskList({ tasks, onToggle, onRemove }: {
  tasks: KitchenTask[];
  onToggle: (id: string) => void;
  onRemove?: (id: string) => void;
}) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div className="task-row-shell" key={task.id}>
          <label className={`task-row ${task.completed ? "task-completed" : ""}`}>
            <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
            <span className="custom-check"><Icon name="check" size={15} /></span>
            <span className="task-copy"><strong>{task.title}</strong><small>{task.area}</small></span>
          </label>
          {onRemove && (
            <button className="task-delete" type="button" onClick={() => onRemove(task.id)} aria-label={`Verwijder taak: ${task.title}`}>
              Verwijder
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function TodayPage({ onNavigate }: { onNavigate: (section: AppSection) => void }) {
  const [tasks, setTasks] = useState(demoTasks);
  const completed = tasks.filter((task) => task.completed).length;
  const today = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  }

  return (
    <>
      <section className="welcome-panel">
        <div>
          <p className="eyebrow light-eyebrow">{today}</p>
          <h2>Fijn dat je er bent.</h2>
          <p>Hier vind je wat er vandaag in de keuken speelt.</p>
        </div>
        <div className="welcome-sun" aria-hidden="true">✳</div>
      </section>
      <div className="metric-grid">
        <MetricCard label="Open taken" value={String(tasks.length - completed)} note="Voorbeeldtaken" icon="list" />
        <MetricCard label="Opslagplekken" value={String(storageLocations.length)} note="In inventarisatie" icon="stock" />
      </div>
      <section className="content-section">
        <div className="section-heading">
          <div><p className="eyebrow">WERKLIJST</p><h2>Voorbeeld voor vandaag</h2></div>
          <button className="text-button" type="button" onClick={() => onNavigate("mep")}>Bekijk MEP <Icon name="arrow" size={16} /></button>
        </div>
        <TaskList tasks={tasks.slice(0, 3)} onToggle={toggleTask} />
      </section>
      <section className="quick-links">
        <button className="quick-link" type="button" onClick={() => onNavigate("recipes")}>
          <span className="quick-icon"><Icon name="book" size={22} /></span>
          <span><strong>Recept opzoeken</strong><small>Bekijk gerechten en bereidingen</small></span>
          <Icon name="arrow" size={18} />
        </button>
        <button className="quick-link" type="button" onClick={() => onNavigate("stock")}>
          <span className="quick-icon"><Icon name="pin" size={22} /></span>
          <span><strong>Waar staat het?</strong><small>Zoek een product of opslagplek</small></span>
          <Icon name="arrow" size={18} />
        </button>
      </section>
    </>
  );
}

type KitchenBoardRecord = Pick<Tables<"kitchen_board_items">,
  "id" | "item_type" | "title" | "description" | "item_status" | "created_at" | "completed_at"
>;

function KitchenBoardList({
  items,
  busyItemId,
  onToggle,
  onRemove
}: {
  items: KitchenBoardRecord[];
  busyItemId: string | null;
  onToggle: (item: KitchenBoardRecord) => void;
  onRemove: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state board-empty">
        <strong>Nog niets op dit lijstje.</strong>
        <p>Nieuwe punten verschijnen hier zodra iemand ze toevoegt.</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {items.map((item) => {
        const completed = item.item_status === "done";
        const busy = busyItemId === item.id;
        return (
          <div className="task-row-shell" key={item.id}>
            <label className={`task-row ${completed ? "task-completed" : ""}`}>
              <input
                type="checkbox"
                checked={completed}
                disabled={busy || busyItemId !== null}
                onChange={() => onToggle(item)}
                aria-label={completed ? "Markeer als open" : "Markeer als afgerond"}
              />
              <span className="custom-check"><Icon name="check" size={15} /></span>
              <span className="task-copy">
                <strong>{item.title}</strong>
                <small>
                  {item.item_type === "low_stock" ? "Bijna op" : "Keukentaak"}
                  {item.description ? ` · ${item.description}` : ""}
                </small>
              </span>
            </label>
            <button
              className="task-delete"
              type="button"
              disabled={busy || busyItemId !== null}
              onClick={() => onRemove(item.id)}
              aria-label={`Verwijder: ${item.title}`}
            >
              Verwijder
            </button>
          </div>
        );
      })}
    </div>
  );
}

function BoardPage() {
  const [items, setItems] = useState<KitchenBoardRecord[]>([]);
  const [newTask, setNewTask] = useState("");
  const [itemType, setItemType] = useState<"task" | "low_stock">("task");
  const [confirmClear, setConfirmClear] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetch("/api/kitchen/board", {
      credentials: "same-origin",
      cache: "no-store"
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(typeof payload.error === "string" ? payload.error : "Het keukenbord kon niet worden geladen.");
        }
        return payload as { items: KitchenBoardRecord[] };
      })
      .then((payload) => {
        if (active) setItems(payload.items);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Het keukenbord kon niet worden geladen.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let requestInFlight = false;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== "visible" || loading || saving || busyItemId !== null || requestInFlight) return;
      requestInFlight = true;

      fetch("/api/kitchen/board", {
        credentials: "same-origin",
        cache: "no-store"
      })
        .then(async (response) => {
          if (!response.ok) return null;
          const payload = await response.json() as { items: KitchenBoardRecord[] };
          return payload.items;
        })
        .then((latestItems) => {
          if (latestItems) setItems(latestItems);
        })
        .catch(() => {
          // Keep the last successfully loaded board visible during a brief network interruption.
        })
        .finally(() => {
          requestInFlight = false;
        });
    }, 10_000);

    return () => window.clearInterval(intervalId);
  }, [loading, saving, busyItemId]);

  const openTaskCount = items.filter((item) => item.item_type === "task" && item.item_status !== "done").length;
  const lowStockCount = items.filter((item) => item.item_type === "low_stock" && item.item_status !== "done").length;
  const taskItems = items.filter((item) => item.item_type === "task");
  const lowStockItems = items.filter((item) => item.item_type === "low_stock");

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title || saving) return;

    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/kitchen/board", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_type: itemType, title })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof payload.error === "string" ? payload.error : "Het punt kon niet worden toegevoegd.");
      }
      setItems((current) => [payload.item as KitchenBoardRecord, ...current]);
      setNewTask("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Het punt kon niet worden toegevoegd.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleItem(item: KitchenBoardRecord) {
    if (busyItemId !== null || saving) return;
    const nextStatus = item.item_status === "done" ? "open" : "done";
    setBusyItemId(item.id);
    setError("");

    try {
      const response = await fetch(`/api/kitchen/board/${item.id}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_status: nextStatus })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof payload.error === "string" ? payload.error : "De status kon niet worden bijgewerkt.");
      }
      setItems((current) => current.map((entry) => entry.id === item.id ? payload.item as KitchenBoardRecord : entry));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "De status kon niet worden bijgewerkt.");
    } finally {
      setBusyItemId(null);
    }
  }

  async function removeItem(id: string) {
    if (busyItemId !== null || saving) return;
    setBusyItemId(id);
    setError("");

    try {
      const response = await fetch(`/api/kitchen/board/${id}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(typeof payload.error === "string" ? payload.error : "Het punt kon niet worden verwijderd.");
      }
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Het punt kon niet worden verwijderd.");
    } finally {
      setBusyItemId(null);
    }
  }

  async function clearBoard() {
    if (saving || busyItemId !== null) return;
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/kitchen/board", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true })
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(typeof payload.error === "string" ? payload.error : "Het keukenbord kon niet worden gewist.");
      }
      setItems([]);
      setConfirmClear(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Het keukenbord kon niet worden gewist.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SAMENWERKEN · GEDEELD</p>
            <h2>Keukenbord</h2>
          </div>
          <StatusTag tone={error ? "amber" : "green"}>{error ? "Controleer verbinding" : "Gedeeld bord"}</StatusTag>
        </div>

        <form className="board-add-form" onSubmit={addItem}>
          <label className="sr-only" htmlFor="board-item-type">Soort punt</label>
          <select
            id="board-item-type"
            className="board-type-select"
            value={itemType}
            disabled={saving || loading}
            onChange={(event) => setItemType(event.target.value as "task" | "low_stock")}
          >
            <option value="task">Nieuwe taak</option>
            <option value="low_stock">Product bijna op</option>
          </select>
          <label className="sr-only" htmlFor="new-board-item">Omschrijving</label>
          <input
            id="new-board-item"
            value={newTask}
            maxLength={160}
            disabled={saving || loading || Boolean(error)}
            onChange={(event) => setNewTask(event.target.value)}
            placeholder={itemType === "low_stock" ? "Bijv. melk is bijna op" : "Wat moet er gebeuren?"}
          />
          <button
            className="primary-button icon-button"
            type="submit"
            aria-label="Punt toevoegen"
            disabled={saving || loading || Boolean(error) || !newTask.trim()}
          >
            <Icon name="plus" />
          </button>
        </form>

        {error && (
          <div className="board-error" role="alert">
            <Icon name="info" size={18} />
            <span>{error}</span>
            <button type="button" onClick={() => setReloadKey((value) => value + 1)}>Opnieuw laden</button>
          </div>
        )}

        {loading && (
          <div className="empty-state" role="status">
            <strong>Het keukenbord laden…</strong>
            <p>We halen de gedeelde punten op.</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="board-summary">
              <span>{openTaskCount} open taken</span>
              <span>{lowStockCount} producten bijna op</span>
            </div>

            {confirmClear && (
              <div className="clear-confirmation" role="alert">
                <strong>Het hele gedeelde bord wissen?</strong>
                <p>Alle taken en voorraadmeldingen verdwijnen ook bij de andere telefoons. Dit kan niet ongedaan worden gemaakt.</p>
                <div>
                  <button className="confirm-clear-button" type="button" disabled={saving} onClick={() => void clearBoard()}>
                    {saving ? "Wissen…" : "Ja, wis het hele bord"}
                  </button>
                  <button className="cancel-clear-button" type="button" disabled={saving} onClick={() => setConfirmClear(false)}>Annuleren</button>
                </div>
              </div>
            )}

            <section className="content-section board-group">
              <div className="section-heading">
                <div><p className="eyebrow">WERKLIJST</p><h2>Te doen</h2></div>
                <StatusTag>{openTaskCount} open</StatusTag>
              </div>
              <KitchenBoardList items={taskItems} busyItemId={saving ? "all" : busyItemId} onToggle={toggleItem} onRemove={removeItem} />
            </section>

            <section className="content-section board-group">
              <div className="section-heading">
                <div><p className="eyebrow">VOORRAADSIGNAAL</p><h2>Bijna op</h2></div>
                <StatusTag tone={lowStockCount > 0 ? "amber" : "neutral"}>{lowStockCount} open</StatusTag>
              </div>
              <KitchenBoardList items={lowStockItems} busyItemId={saving ? "all" : busyItemId} onToggle={toggleItem} onRemove={removeItem} />
            </section>

            <div className="board-bottom-actions">
              <button
                className="clear-board-button"
                type="button"
                disabled={items.length === 0 || saving || busyItemId !== null}
                onClick={() => setConfirmClear((current) => !current)}
              >
                Wis hele bord
              </button>
              <span>Wijzigingen worden automatisch opgehaald op andere telefoons.</span>
            </div>
          </>
        )}
      </section>
    </>
  );
}

function MepPage() {
  const [tasks, setTasks] = useState(mepTasks);
  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  }
  return (
    <>
      <section className="callout-card">
        <div className="callout-icon"><Icon name="clock" size={22} /></div>
        <div><strong>Voorbereiden voor de werkdag</strong><p>De eerste taken zijn gekoppeld aan de koelwerkbank en de bakkerij. De definitieve hoeveelheden en tijden vullen we later met jullie in.</p></div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">KEUKEN · KWB1</p><h2>Koelwerkbank</h2></div><StatusTag tone="green">Prep</StatusTag></div>
        <TaskList tasks={tasks.filter((task) => task.area.startsWith("KWB1"))} onToggle={toggleTask} />
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">BAKKERIJ</p><h2>Deeg & taarten</h2></div></div>
        <TaskList tasks={tasks.filter((task) => task.area === "Bakkerij")} onToggle={toggleTask} />
        <p className="helper-text">Harde-wenerdeeg krijgt straks een eigen recept met rusttijd, werkwijze en een terugkerende voorbereiding in de planning.</p>
      </section>
    </>
  );
}

function RecipeTile({ recipe }: { recipe: RecipeSummary }) {
  return (
    <article className="recipe-card">
      {recipe.image ? <img className="recipe-image" src={recipe.image} alt="Broodje oude kaas met tomaat, groen en oude kaas" /> :
        <div className="recipe-placeholder"><Icon name={recipe.kind === "bakery" ? "chef" : "book"} size={28} /></div>}
      <div className="recipe-body">
        <div className="recipe-meta"><span>{recipe.category}</span>{recipe.price && <strong>{recipe.price}</strong>}</div>
        <h3>{recipe.name}</h3>
        <p>{recipe.description}</p>
        {recipe.ingredients && <div className="ingredient-chips">{recipe.ingredients.map((ingredient) => <span key={ingredient}>{ingredient}</span>)}</div>}
        {recipe.location && <p className="location-line"><Icon name="pin" size={14} /> {recipe.location}</p>}
        <div className="recipe-footer">
          <StatusTag tone={recipe.status === "in-progress" ? "green" : "amber"}>{recipe.status === "in-progress" ? "Basis bekend" : "Recept aanvullen"}</StatusTag>
          <span className="muted-small">Recept in opbouw</span>
        </div>
      </div>
    </article>
  );
}

function RecipesPage() {
  const lunch = recipes.filter((recipe) => recipe.kind === "dish");
  const prep = recipes.filter((recipe) => recipe.kind === "preparation");
  const bakery = recipes.filter((recipe) => recipe.kind === "bakery");
  return (
    <>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">LUNCH</p><h2>Gerechten</h2></div><StatusTag>1 voorbeeld</StatusTag></div>
        <div className="recipe-grid">{lunch.map((recipe) => <RecipeTile key={recipe.id} recipe={recipe} />)}</div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">KOELWERKBANK</p><h2>Basisbereidingen</h2></div></div>
        <div className="recipe-grid">{prep.map((recipe) => <RecipeTile key={recipe.id} recipe={recipe} />)}</div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">EIGEN BAKKERIJ</p><h2>Deeg & taarten</h2></div></div>
        <div className="recipe-grid">{bakery.map((recipe) => <RecipeTile key={recipe.id} recipe={recipe} />)}</div>
      </section>
      <div className="note-panel"><Icon name="info" size={18} /><p>Dit zijn startkaarten. We vullen hoeveelheden, stap-voor-stap werkwijzen, foto's, allergenen en bewaarinformatie aan op basis van jullie echte recepten.</p></div>
    </>
  );
}

type KitchenAreaRecord = Pick<Tables<"kitchen_areas">,
  "id" | "code" | "name" | "description" | "parent_area_id" | "sort_order"
>;

type KitchenEquipmentRecord = Pick<Tables<"kitchen_equipment">,
  "id" | "area_id" | "code" | "name" | "equipment_type" | "notes" |
  "temperature_min_c" | "temperature_max_c" | "haccp_monitoring_enabled"
>;

type StorageLocationRecord = Pick<Tables<"storage_locations">,
  "id" | "area_id" | "equipment_id" | "parent_location_id" | "code" |
  "name" | "description" | "shelf_label" | "sort_order"
>;

interface KitchenLocationsResponse {
  areas: KitchenAreaRecord[];
  equipment: KitchenEquipmentRecord[];
  storageLocations: StorageLocationRecord[];
}

const equipmentTypeLabels: Record<string, string> = {
  refrigerator: "Koelkast",
  freezer: "Vriezer",
  refrigerated_workbench: "Koelwerkbank",
  oven: "Oven",
  fryer: "Friteuse",
  dishwasher: "Vaatwasser",
  other: "Overig"
};

function StockPage() {
  const [inventory, setInventory] = useState<KitchenLocationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [databaseError, setDatabaseError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/kitchen/locations", {
      credentials: "same-origin",
      cache: "no-store"
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(typeof payload.error === "string" ? payload.error : "De keukeninventaris kon niet worden geladen.");
        }
        return payload as KitchenLocationsResponse;
      })
      .then((payload) => {
        if (!active) return;
        setInventory(payload);
        setDatabaseError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDatabaseError(error instanceof Error ? error.message : "De keukeninventaris kon niet worden geladen.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const areasById = new Map((inventory?.areas ?? []).map((area) => [area.id, area]));
  const equipmentById = new Map((inventory?.equipment ?? []).map((equipment) => [equipment.id, equipment]));

  return (
    <>
      <section className="callout-card">
        <div className="callout-icon"><Icon name="pin" size={22} /></div>
        <div>
          <strong>Zoek op plek, niet alleen op product.</strong>
          <p>Elke kast, koelkast en werkplek krijgt een herkenbare code. Deze lijst komt nu uit de gedeelde keukeninventaris.</p>
        </div>
      </section>

      {loading && (
        <div className="empty-state" role="status">
          <strong>Keukeninventaris laden…</strong>
          <p>We halen de apparaten en opslagplekken op.</p>
        </div>
      )}

      {inventory && (
        <>
          <section className="content-section">
            <div className="section-heading">
              <div><p className="eyebrow">KEUKENINVENTARIS</p><h2>Apparaten</h2></div>
              <StatusTag tone="green">Gedeelde database</StatusTag>
            </div>
            <div className="location-grid">
              {inventory.equipment.map((equipment) => {
                const area = equipment.area_id ? areasById.get(equipment.area_id) : undefined;
                const hasTemperatureRange = equipment.temperature_min_c !== null || equipment.temperature_max_c !== null;
                return (
                  <article className="location-card" key={equipment.id}>
                    <div className="location-card-top">
                      <span className="location-code">{equipment.code}</span>
                      <StatusTag tone="neutral">{equipmentTypeLabels[equipment.equipment_type] ?? "Apparaat"}</StatusTag>
                    </div>
                    <h3>{equipment.name}</h3>
                    <p className="location-area">{area?.name ?? "Ruimte nog niet gekoppeld"}</p>
                    {equipment.notes && <p>{equipment.notes}</p>}
                    <p className="helper-text">
                      {hasTemperatureRange
                        ? `Ingestelde temperatuurgrens: ${equipment.temperature_min_c ?? "—"} tot ${equipment.temperature_max_c ?? "—"} °C`
                        : "Temperatuurgrenzen nog niet ingevuld."}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="content-section">
            <div className="section-heading">
              <div><p className="eyebrow">OPSLAGLOCATIES</p><h2>Wat staat waar?</h2></div>
              <StatusTag>{inventory.storageLocations.length} plekken</StatusTag>
            </div>
            <div className="location-grid">
              {inventory.storageLocations.map((location) => {
                const area = areasById.get(location.area_id);
                const equipment = location.equipment_id ? equipmentById.get(location.equipment_id) : undefined;
                return (
                  <article className="location-card" key={location.id}>
                    <div className="location-card-top">
                      <span className="location-code">{location.code ?? "Locatie"}</span>
                      <StatusTag tone="neutral">{equipment?.code ?? area?.code ?? "Opslag"}</StatusTag>
                    </div>
                    <h3>{location.name}</h3>
                    <p className="location-area">
                      {equipment ? equipment.name : area?.name ?? "Ruimte nog niet gekoppeld"}
                      {location.shelf_label ? ` · ${location.shelf_label}` : ""}
                    </p>
                    {location.description && <p>{location.description}</p>}
                  </article>
                );
              })}
              {inventory.storageLocations.length === 0 && (
                <div className="empty-state"><strong>Er zijn nog geen opslagplekken geregistreerd.</strong><p>Voeg ze later toe zodra de inventaris compleet is.</p></div>
              )}
            </div>
          </section>
        </>
      )}

      {!inventory && !loading && (
        <>
          <div className="note-panel" role="status">
            <Icon name="info" size={18} />
            <p><strong>Voorbeeldweergave.</strong> {databaseError} De onderstaande lijst is nog geen live inventaris.</p>
          </div>
          <section className="content-section">
            <div className="section-heading"><div><p className="eyebrow">VOORBEELDGEGEVENS</p><h2>Bekende opslagplekken</h2></div><StatusTag tone="amber">Niet live</StatusTag></div>
            <div className="location-grid">
              {storageLocations.map((location) => (
                <article className="location-card" key={location.id}>
                  <div className="location-card-top">
                    <span className="location-code">{location.id}</span>
                    <StatusTag tone={location.status === "known" ? "green" : "amber"}>{location.status === "known" ? "Bekend" : "Nog controleren"}</StatusTag>
                  </div>
                  <h3>{location.name}</h3>
                  <p className="location-area">{location.area}</p>
                  <p>{location.description}</p>
                  <div className="location-items">{location.items.map((item) => <span key={item}>{item}</span>)}</div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      <p className="helper-text">De inventaris is nog niet compleet. Temperatuurgrenzen, hoeveelheden en ontbrekende plankindelingen vullen we pas in na controle op locatie.</p>
    </>
  );
}

function KitchenApp({ onLock }: { onLock: () => void }) {
  const [activeSection, setActiveSection] = useState<AppSection>("today");
  const [toolsOpen, setToolsOpen] = useState(false);

  function selectNavigation(id: NavigationItem["id"]) {
    if (id === "tools") {
      setToolsOpen(true);
      return;
    }
    setActiveSection(id);
  }

  function renderPage() {
    switch (activeSection) {
      case "today": return <TodayPage onNavigate={setActiveSection} />;
      case "board": return <BoardPage />;
      case "mep": return <MepPage />;
      case "recipes": return <RecipesPage />;
      case "stock": return <StockPage />;
      default: return <TodayPage onNavigate={setActiveSection} />;
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-symbol">B</span>
          <span><strong>Buurtboerderij</strong><small>Keukenassistent</small></span>
        </div>
        <span className="topbar-label">Samen maken we de keuken overzichtelijk</span>
        <button className="lock-button" type="button" onClick={onLock}><Icon name="lock" size={17} /> Vergrendel</button>
      </header>
      <aside className="desktop-navigation" aria-label="Hoofdnavigatie">
        {navigation.map((section) => <SectionButton key={section.id} section={section} active={section.id === "tools" ? toolsOpen : activeSection === section.id} onSelect={() => selectNavigation(section.id)} />)}
      </aside>
      <main className="app-main">
        <PageIntro section={activeSection} />
        {activeSection !== "stock" && activeSection !== "board" && <DemoNotice />}
        {renderPage()}
        <footer className="app-footer">Buurtboerderij · Keukenassistent <span>eerste proefopzet</span></footer>
      </main>
      <nav className="mobile-navigation" aria-label="Hoofdnavigatie">
        {navigation.map((section) => <SectionButton key={section.id} section={section} active={section.id === "tools" ? toolsOpen : activeSection === section.id} onSelect={() => selectNavigation(section.id)} compact />)}
      </nav>
      {toolsOpen && <ToolsOverlay onClose={() => setToolsOpen(false)} />}
    </div>
  );
}


export default function App() {
  const [unlocked, setUnlocked] = useState(false);

  async function lockApp() {
    try {
      await fetch("/api/access/logout", {
        method: "POST",
        credentials: "same-origin"
      });
    } finally {
      setUnlocked(false);
    }
  }

  return unlocked
    ? <KitchenApp onLock={() => void lockApp()} />
    : <AccessGate onUnlock={() => setUnlocked(true)} />;
}
