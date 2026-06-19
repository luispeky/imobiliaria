import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildPropertyData } from "@/lib/property";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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

    const dup = await prisma.property.findFirst({
      where: { code, NOT: { id } },
    });
    if (dup) {
      return NextResponse.json(
        { error: "Já existe outro imóvel com este código." },
        { status: 409 }
      );
    }

    const property = await prisma.property.update({
      where: { id },
      data: buildPropertyData(body, code, title),
    });
    return NextResponse.json({ property });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar imóvel." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.property.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir imóvel." }, { status: 500 });
  }
}
