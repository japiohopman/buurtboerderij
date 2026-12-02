import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { demoTasks, mepTasks, recipes, storageLocations, type AppSection, type KitchenTask, type RecipeSummary } from "./data/demoData";
import { Icon, type IconName } from "./components/Icon";
import { AccessGate } from "./components/AccessGate";
import type { Tables } from "./lib/supabase/database.types";

const navigation: { id: AppSection; label: string; icon: IconName }[] = [
  { id: "today", label: "Vandaag", icon: "home" },
  { id: "board", label: "Keukenbord", icon: "board" },
  { id: "mep", label: "MEP", icon: "chef" },
  { id: "recipes", label: "Recepten", icon: "book" },
  { id: "stock", label: "Voorraad", icon: "stock" }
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

function BoardPage() {
  const [tasks, setTasks] = useState(demoTasks);
  const [newTask, setNewTask] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  }

  function removeTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    setTasks((current) => [{ id: `local-${Date.now()}`, title, area: "Toegevoegd in deze proefopzet", completed: false }, ...current]);
    setNewTask("");
  }

  return (
    <>
      <section className="content-section">
        <div className="section-heading">
          <div><p className="eyebrow">SAMENWERKEN</p><h2>Te doen</h2></div>
          <button className="clear-board-button" type="button" disabled={tasks.length === 0} onClick={() => setConfirmClear(true)}>Wis hele bord</button>
        </div>
        {confirmClear && (
          <div className="clear-confirmation" role="alert">
            <strong>Weet je zeker dat het hele bord leeg mag?</strong>
            <p>Alle voorbeeldtaken worden uit dit scherm verwijderd.</p>
            <div>
              <button className="confirm-clear-button" type="button" onClick={() => { setTasks([]); setConfirmClear(false); }}>Ja, wis het bord</button>
              <button className="cancel-clear-button" type="button" onClick={() => setConfirmClear(false)}>Annuleren</button>
            </div>
          </div>
        )}
        <form className="add-task-form" onSubmit={addTask}>
          <label className="sr-only" htmlFor="new-task">Nieuwe taak</label>
          <input id="new-task" value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Welke taak moet erbij?" />
          <button className="primary-button icon-button" type="submit" aria-label="Taak toevoegen"><Icon name="plus" /></button>
        </form>
        {tasks.length > 0
          ? <TaskList tasks={tasks} onToggle={toggleTask} onRemove={removeTask} />
          : <div className="empty-state"><strong>Het bord is leeg.</strong><p>Voeg een nieuwe taak toe wanneer er iets gedaan moet worden.</p></div>}
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">VOORRAADSIGNAAL</p><h2>Bijna op</h2></div></div>
        <div className="empty-state">
          <span className="empty-icon"><Icon name="package" size={25} /></span>
          <strong>Hier komen producten die bijna op zijn.</strong>
          <p>Bijvoorbeeld melk, eieren, uien of bloem. In deze proefopzet worden meldingen nog niet gedeeld of bewaard.</p>
        </div>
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
        {navigation.map((section) => <SectionButton key={section.id} section={section} active={activeSection === section.id} onSelect={() => setActiveSection(section.id)} />)}
      </aside>
      <main className="app-main">
        <PageIntro section={activeSection} />
        {activeSection !== "stock" && <DemoNotice />}
        {renderPage()}
        <footer className="app-footer">Buurtboerderij · Keukenassistent <span>eerste proefopzet</span></footer>
      </main>
      <nav className="mobile-navigation" aria-label="Hoofdnavigatie">
        {navigation.map((section) => <SectionButton key={section.id} section={section} active={activeSection === section.id} onSelect={() => setActiveSection(section.id)} compact />)}
      </nav>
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
