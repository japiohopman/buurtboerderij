export type AppSection = "today" | "board" | "mep" | "recipes" | "stock";

export interface RecipeSummary {
  id: string;
  name: string;
  category: string;
  kind: "dish" | "preparation" | "bakery";
  description: string;
  location?: string;
  image?: string;
  price?: string;
  status: "in-progress" | "draft";
  ingredients?: string[];
}

export interface StorageLocation {
  id: string;
  name: string;
  area: string;
  description: string;
  items: string[];
  status: "known" | "to-check";
}

export interface KitchenTask {
  id: string;
  title: string;
  area: string;
  completed: boolean;
}

export const demoTasks: KitchenTask[] = [
  { id: "task-1", title: "Gegrilde groenten controleren en klaarzetten", area: "Koelwerkbank", completed: false },
  { id: "task-2", title: "Hummus controleren", area: "Koelwerkbank", completed: false },
  { id: "task-3", title: "Tomatensalsa klaarzetten", area: "Koelwerkbank", completed: false },
  { id: "task-4", title: "Soepvoorraad in de vriezer controleren", area: "Vriezer", completed: true }
];

export const recipes: RecipeSummary[] = [
  {
    id: "broodje-oude-kaas",
    name: "Broodje oude kaas",
    category: "Broodjes",
    kind: "dish",
    description: "Oude kaas, tomatensalsa, tuinkers en mosterdmayonaise.",
    location: "Samenstellen bij de keuken",
    image: "/images/recipes/lunch/broodje-oude-kaas.jpg",
    price: "€ 7,25",
    status: "in-progress",
    ingredients: ["Oude kaas", "Tomatensalsa", "Tuinkers", "Mosterdmayonaise"]
  },
  {
    id: "gegrilde-groenten",
    name: "Gegrilde groenten",
    category: "Basisbereidingen",
    kind: "preparation",
    description: "Voorbereide groenten voor lunchgerechten.",
    location: "KWB1 – Koelwerkbank",
    status: "draft"
  },
  {
    id: "hummus",
    name: "Hummus",
    category: "Basisbereidingen",
    kind: "preparation",
    description: "Basisbereiding voor onder andere het hummusbroodje.",
    location: "KWB1 – Koelwerkbank",
    status: "draft"
  },
  {
    id: "pesto",
    name: "Pesto",
    category: "Basisbereidingen",
    kind: "preparation",
    description: "Basisbereiding voor het capresebroodje.",
    location: "KWB1 – Koelwerkbank",
    status: "draft"
  },
  {
    id: "tomatensalsa",
    name: "Tomatensalsa",
    category: "Basisbereidingen",
    kind: "preparation",
    description: "Gebruikt op het broodje oude kaas. Bewaar- en bereidingsgegevens nog aanvullen.",
    location: "KWB1 – Koelwerkbank",
    status: "draft"
  },
  {
    id: "harde-wenerdeeg",
    name: "Harde-wenerdeeg",
    category: "Bakkerij",
    kind: "bakery",
    description: "Voorbereiding voor eigen taarten. Rusttijd en werkwijze nog vastleggen.",
    location: "Bakkerij / opslag nog te bepalen",
    status: "draft"
  }
];

export const storageLocations: StorageLocation[] = [
  {
    id: "V1",
    name: "Vriezer",
    area: "Keuken",
    description: "Vooral bittergarnituur en back-up soep in vacuümzakken.",
    items: ["Bittergarnituur", "Soep in vacuümzakken (back-up)"],
    status: "known"
  },
  {
    id: "K1",
    name: "Koelkast prep",
    area: "Keuken",
    description: "Globale indeling bekend; exacte plankindeling nog controleren.",
    items: ["Zuivel bovenin", "Groenten", "Vlees"],
    status: "to-check"
  },
  {
    id: "K2",
    name: "Koelkast bediening",
    area: "Voorkant / bediening",
    description: "Koeling voor de voorkant van de zaak.",
    items: ["Brood", "Taarten"],
    status: "known"
  },
  {
    id: "M1",
    name: "Droogwarenmagazijn",
    area: "Ruimte bediening / bar",
    description: "Droogwarenvoorraad buiten de koelingen.",
    items: ["Kikkererwten", "Bloem", "Ketchup", "Kruiden"],
    status: "known"
  },
  {
    id: "B1",
    name: "Barvoorraad",
    area: "Bar",
    description: "Fruit voor de bar; precieze opslagplek nog vastleggen.",
    items: ["Sinaasappels", "Overig fruit"],
    status: "to-check"
  },
  {
    id: "KWB1",
    name: "Koelwerkbank",
    area: "Keuken / prep",
    description: "Koelwerkbank met voorbereide producten voor de mise-en-place.",
    items: ["Gegrilde groenten", "Hummus", "Pesto", "Tomatensalsa"],
    status: "known"
  }
];

export const mepTasks: KitchenTask[] = [
  { id: "mep-1", title: "Gegrilde groenten voorbereiden", area: "KWB1 · Koelwerkbank", completed: false },
  { id: "mep-2", title: "Hummus maken en labelen", area: "KWB1 · Koelwerkbank", completed: false },
  { id: "mep-3", title: "Pesto maken en labelen", area: "KWB1 · Koelwerkbank", completed: false },
  { id: "mep-4", title: "Tomatensalsa maken en labelen", area: "KWB1 · Koelwerkbank", completed: false },
  { id: "mep-5", title: "Harde-wenerdeeg inplannen", area: "Bakkerij", completed: false }
];
