import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const data: any = {};

    if (body.scheduledAt) {
      const when = new Date(body.scheduledAt);
      if (isNaN(when.getTime())) {
        return NextResponse.json({ error: "Data inválida." }, { status: 400 });
      }
      data.scheduledAt = when;
    }
    if (body.status) data.status = body.status;
    if (body.propertyId) data.propertyId = body.propertyId;
    if (body.clientId) data.clientId = body.clientId;
    if (body.notes !== undefined) data.notes = body.notes || null;

    const visit = await prisma.visit.update({
      where: { id },
      data,
      include: {
        property: {
          select: { id: true, code: true, title: true, city: true, neighborhood: true },
        },
        client: { select: { id: true, name: true, phone: true } },
      },
    });
    return NextResponse.json({ visit });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar visita." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.visit.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir visita." }, { status: 500 });
  }
}
