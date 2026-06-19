import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const [properties, ownersCount, clients, upcomingVisits] = await Promise.all([
    prisma.property.findMany({
      include: { owner: true, _count: { select: { visits: true } } },
    }),
    prisma.owner.count(),
    prisma.client.findMany(),
    prisma.visit.findMany({
      where: { status: "SCHEDULED", scheduledAt: { gte: new Date() } },
      include: {
        property: {
          select: { id: true, code: true, title: true, city: true, neighborhood: true },
        },
        client: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { scheduledAt: "asc" },
      take: 6,
    }),
  ]);

  const availableCount = properties.filter((p) => p.status === "AVAILABLE").length;
  const reservedCount = properties.filter((p) => p.status === "RESERVED").length;
  const closedCount = properties.filter(
    (p) => p.status === "SOLD" || p.status === "RENTED"
  ).length;
  const forSaleCount = properties.filter((p) => p.purpose === "SALE").length;
  const forRentCount = properties.filter((p) => p.purpose === "RENT").length;

  // Valor da carteira = soma dos preços de venda disponíveis/reservados
  const portfolioValue = properties
    .filter((p) => p.purpose === "SALE" && p.status !== "SOLD")
    .reduce((acc, p) => acc + p.price, 0);

  const typeCounts: Record<string, number> = {};
  for (const p of properties) {
    typeCounts[p.type] = (typeCounts[p.type] || 0) + 1;
  }
  const byType = Object.entries(typeCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  const featuredProperties = properties
    .filter((p) => p.featured)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  const activeClientsCount = clients.filter(
    (c) => c.status === "ACTIVE" || c.status === "NEGOTIATING"
  ).length;

  return NextResponse.json({
    totalProperties: properties.length,
    availableCount,
    reservedCount,
    closedCount,
    forSaleCount,
    forRentCount,
    portfolioValue,
    ownersCount,
    clientsCount: clients.length,
    activeClientsCount,
    upcomingVisitsCount: upcomingVisits.length,
    byType,
    featuredProperties,
    upcomingVisits,
  });
}
