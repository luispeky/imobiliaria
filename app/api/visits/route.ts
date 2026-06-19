import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const propertySelect = {
  id: true,
  code: true,
  title: true,
  city: true,
  neighborhood: true,
} as const;
const clientSelect = { id: true, name: true, phone: true } as const;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || undefined;

  const where: any = {};
  if (status) where.status = status;

  const visits = await prisma.visit.findMany({
    where,
    include: {
      property: { select: propertySelect },
      client: { select: clientSelect },
      user: { select: { name: true } },
    },
    orderBy: { scheduledAt: "asc" },
  });
  return NextResponse.json({ visits });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { propertyId, clientId, scheduledAt } = body;
    if (!propertyId || !clientId || !scheduledAt) {
      return NextResponse.json(
        { error: "Imóvel, cliente e data são obrigatórios." },
        { status: 400 }
      );
    }

    const when = new Date(scheduledAt);
    if (isNaN(when.getTime())) {
      return NextResponse.json({ error: "Data inválida." }, { status: 400 });
    }

    const session = await getSession();
    const visit = await prisma.visit.create({
      data: {
        propertyId,
        clientId,
        scheduledAt: when,
        status: body.status || "SCHEDULED",
        notes: body.notes || null,
        userId: session?.id || null,
      },
      include: {
        property: { select: propertySelect },
        client: { select: clientSelect },
      },
    });
    return NextResponse.json({ visit }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao agendar visita." }, { status: 500 });
  }
}
