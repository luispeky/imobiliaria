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
    const client = await prisma.client.update({
      where: { id },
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
    return NextResponse.json({ client });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar cliente." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.client.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir cliente." }, { status: 500 });
  }
}
