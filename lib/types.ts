export type Owner = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  document: string | null;
  notes: string | null;
  createdAt: string;
  _count?: { properties: number };
};

export type Property = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  type: "CASA" | "APARTAMENTO" | "TERRENO" | "COMERCIAL" | "RURAL";
  purpose: "SALE" | "RENT";
  status: "AVAILABLE" | "RESERVED" | "SOLD" | "RENTED";
  price: number;
  condoFee: number | null;
  iptu: number | null;
  bedrooms: number;
  bathrooms: number;
  suites: number;
  garage: number;
  area: number;
  cep: string | null;
  address: string | null;
  number: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  featured: boolean;
  ownerId: string | null;
  owner?: Owner | null;
  createdAt: string;
  updatedAt: string;
  _count?: { visits: number };
};

export type Client = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  interest: "BUY" | "RENT" | "BOTH";
  budget: number | null;
  status: "ACTIVE" | "NEGOTIATING" | "CLOSED" | "LOST";
  notes: string | null;
  createdAt: string;
  _count?: { visits: number };
};

export type Visit = {
  id: string;
  scheduledAt: string;
  status: "SCHEDULED" | "DONE" | "CANCELED";
  notes: string | null;
  createdAt: string;
  propertyId: string;
  clientId: string;
  property?: Pick<Property, "id" | "code" | "title" | "city" | "neighborhood">;
  client?: Pick<Client, "id" | "name" | "phone">;
  user?: { name: string } | null;
};

export type DashboardData = {
  totalProperties: number;
  availableCount: number;
  reservedCount: number;
  closedCount: number;
  forSaleCount: number;
  forRentCount: number;
  portfolioValue: number;
  ownersCount: number;
  clientsCount: number;
  activeClientsCount: number;
  upcomingVisitsCount: number;
  byType: { type: string; count: number }[];
  featuredProperties: Property[];
  upcomingVisits: Visit[];
};
