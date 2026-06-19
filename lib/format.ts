export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value || 0);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value || 0);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export const PROPERTY_TYPE_LABELS: Record<string, string> = {
  CASA: "Casa",
  APARTAMENTO: "Apartamento",
  TERRENO: "Terreno",
  COMERCIAL: "Comercial",
  RURAL: "Rural / Chácara",
};

export const PURPOSE_LABELS: Record<string, string> = {
  SALE: "Venda",
  RENT: "Aluguel",
};

export const PROPERTY_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Disponível",
  RESERVED: "Reservado",
  SOLD: "Vendido",
  RENTED: "Alugado",
};

export const CLIENT_INTEREST_LABELS: Record<string, string> = {
  BUY: "Comprar",
  RENT: "Alugar",
  BOTH: "Comprar / Alugar",
};

export const CLIENT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Ativo",
  NEGOTIATING: "Em negociação",
  CLOSED: "Fechado",
  LOST: "Perdido",
};

export const VISIT_STATUS_LABELS: Record<string, string> = {
  SCHEDULED: "Agendada",
  DONE: "Realizada",
  CANCELED: "Cancelada",
};
