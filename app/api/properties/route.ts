import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildPropertyData } from "@/lib/property";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type") || undefined;
  const purpose = searchParams.get("purpose") || undefined;
  const status = searchParams.get("status") || undefined;

  const where: any = {};
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { code: { contains: q } },
      { neighborhood: { contains: q } },
      { city: { contains: q } },
    ];
  }
  if (type) where.type = type;
  if (purpose) where.purpose = purpose;
  if (status) where.status = status;

  const properties = await prisma.property.findMany({
    where,
    include: {
      owner: true,
      _count: { select: { visits: true } },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ properties });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim();
    const title = String(body.title || "").trim();
    if (!code || !title) {
      return NextResponse.json(
        { error: "Código e título são obrigatórios." },
        { status: 400 }
      );
    }

    const exists = await prisma.property.findUnique({ where: { code } });
    if (exists) {
      return NextResponse.json(
        { error: "Já existe um imóvel com este código." },
        { status: 409 }
      );
    }

    const property = await prisma.property.create({
      data: buildPropertyData(body, code, title),
    });
    return NextResponse.json({ property }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar imóvel." }, { status: 500 });
  }
}
