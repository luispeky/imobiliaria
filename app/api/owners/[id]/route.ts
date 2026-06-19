import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
    }
    const owner = await prisma.owner.update({
      where: { id },
      data: {
        name,
        email: body.email || null,
        phone: body.phone || null,
        document: body.document || null,
        notes: body.notes || null,
      },
    });
    return NextResponse.json({ owner });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar proprietário." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.owner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir proprietário." }, { status: 500 });
  }
}
