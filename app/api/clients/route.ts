import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status") || undefined;
  const interest = searchParams.get("interest") || undefined;

  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
    ];
  }
  if (status) where.status = status;
  if (interest) where.interest = interest;

  const clients = await prisma.client.findMany({
    where,
    include: { _count: { select: { visits: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ clients });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
    }
    const client = await prisma.client.create({
      data: {
        name,
        email: body.email || null,
        phone: body.phone || null,
        interest: body.interest || "BUY",
        budget: body.budget ? Number(body.budget) : null,
        status: body.status || "ACTIVE",
        notes: body.notes || null,
      },
    });
    return NextResponse.json({ client }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar cliente." }, { status: 500 });
  }
}
