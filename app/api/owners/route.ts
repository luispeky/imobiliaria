import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const owners = await prisma.owner.findMany({
    include: { _count: { select: { properties: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ owners });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
    }
    const owner = await prisma.owner.create({
      data: {
        name,
        email: body.email || null,
        phone: body.phone || null,
        document: body.document || null,
        notes: body.notes || null,
      },
    });
    return NextResponse.json({ owner }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar proprietário." }, { status: 500 });
  }
}
