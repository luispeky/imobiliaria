import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@imobiliaria.com";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const name = process.env.ADMIN_NAME || "Administrador";

  // Admin
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role: "admin",
      },
    });
    console.log(`Admin criado: ${email} / ${password}`);
  } else {
    console.log(`Admin já existe: ${email}`);
  }

  // Dados de exemplo (apenas se a carteira estiver vazia)
  const count = await prisma.property.count();
  if (count > 0) {
    console.log("Banco já possui imóveis — pulando dados de exemplo.");
    return;
  }

  const ana = await prisma.owner.create({
    data: {
      name: "Ana Beatriz Souza",
      email: "ana.souza@email.com",
      phone: "(91) 98111-2233",
      document: "123.456.789-00",
      notes: "Proprietária de dois imóveis na região central.",
    },
  });
  const carlos = await prisma.owner.create({
    data: {
      name: "Carlos Henrique Lima",
      email: "carlos.lima@email.com",
      phone: "(91) 99222-4455",
      document: "987.654.321-00",
    },
  });
  const construtora = await prisma.owner.create({
    data: {
      name: "Construtora Horizonte LTDA",
      email: "contato@horizonte.com.br",
      phone: "(91) 3232-7788",
      document: "12.345.678/0001-90",
      notes: "Lançamentos e unidades na planta.",
    },
  });

  const properties = [
    {
      code: "IM-001",
      title: "Apartamento 3 quartos no Umarizal",
      description: "Apartamento amplo, varanda gourmet, vista para a baía. Andar alto.",
      type: "APARTAMENTO",
      purpose: "SALE",
      status: "AVAILABLE",
      price: 780000,
      condoFee: 950,
      iptu: 2400,
      bedrooms: 3,
      bathrooms: 2,
      suites: 1,
      garage: 2,
      area: 110,
      cep: "66050-000",
      address: "Av. Generalíssimo Deodoro",
      number: "1500",
      neighborhood: "Umarizal",
      city: "Belém",
      state: "PA",
      featured: true,
      ownerId: ana.id,
    },
    {
      code: "IM-002",
      title: "Casa em condomínio fechado",
      description: "Casa duplex com 4 suítes, piscina e área de lazer completa.",
      type: "CASA",
      purpose: "SALE",
      status: "RESERVED",
      price: 1250000,
      iptu: 3800,
      bedrooms: 4,
      bathrooms: 5,
      suites: 4,
      garage: 4,
      area: 320,
      cep: "66635-110",
      address: "Alameda das Palmeiras",
      number: "42",
      neighborhood: "Parque Verde",
      city: "Belém",
      state: "PA",
      featured: true,
      ownerId: carlos.id,
    },
    {
      code: "IM-003",
      title: "Apartamento 2 quartos para alugar",
      description: "Próximo a faculdades e comércio. Mobiliado, pronto para morar.",
      type: "APARTAMENTO",
      purpose: "RENT",
      status: "AVAILABLE",
      price: 2200,
      condoFee: 600,
      iptu: 1100,
      bedrooms: 2,
      bathrooms: 1,
      suites: 0,
      garage: 1,
      area: 62,
      cep: "66055-260",
      address: "Travessa 14 de Março",
      number: "980",
      neighborhood: "São Brás",
      city: "Belém",
      state: "PA",
      ownerId: ana.id,
    },
    {
      code: "IM-004",
      title: "Sala comercial no centro empresarial",
      description: "Sala de 45m² em torre comercial, ar-condicionado e recepção.",
      type: "COMERCIAL",
      purpose: "RENT",
      status: "AVAILABLE",
      price: 3500,
      condoFee: 1200,
      bedrooms: 0,
      bathrooms: 1,
      suites: 0,
      garage: 1,
      area: 45,
      cep: "66053-000",
      address: "Av. Nazaré",
      number: "700",
      neighborhood: "Nazaré",
      city: "Belém",
      state: "PA",
      ownerId: construtora.id,
    },
    {
      code: "IM-005",
      title: "Terreno 360m² em área de expansão",
      description: "Terreno plano, documentação em dia, ótimo para construção residencial.",
      type: "TERRENO",
      purpose: "SALE",
      status: "AVAILABLE",
      price: 290000,
      bedrooms: 0,
      bathrooms: 0,
      suites: 0,
      garage: 0,
      area: 360,
      cep: "67120-000",
      address: "Rodovia Augusto Montenegro, km 12",
      neighborhood: "Parque Guajará",
      city: "Ananindeua",
      state: "PA",
      ownerId: carlos.id,
    },
    {
      code: "IM-006",
      title: "Cobertura duplex com vista panorâmica",
      description: "Cobertura de luxo, 4 suítes, terraço com piscina privativa.",
      type: "APARTAMENTO",
      purpose: "SALE",
      status: "SOLD",
      price: 2100000,
      condoFee: 1800,
      iptu: 6200,
      bedrooms: 4,
      bathrooms: 6,
      suites: 4,
      garage: 4,
      area: 260,
      cep: "66055-200",
      address: "Av. Visconde de Souza Franco",
      number: "55",
      neighborhood: "Reduto",
      city: "Belém",
      state: "PA",
      ownerId: construtora.id,
    },
    {
      code: "IM-007",
      title: "Chácara com 5.000m² e nascente",
      description: "Área rural com casa sede, pomar e nascente própria.",
      type: "RURAL",
      purpose: "SALE",
      status: "AVAILABLE",
      price: 540000,
      bedrooms: 3,
      bathrooms: 2,
      suites: 1,
      garage: 3,
      area: 5000,
      cep: "68720-000",
      address: "Estrada do Maracujá, s/n",
      neighborhood: "Zona Rural",
      city: "Santa Izabel do Pará",
      state: "PA",
      featured: true,
      ownerId: carlos.id,
    },
  ];

  const created: { id: string; code: string }[] = [];
  for (const p of properties) {
    const prop = await prisma.property.create({ data: p });
    created.push({ id: prop.id, code: prop.code });
  }

  const mariana = await prisma.client.create({
    data: {
      name: "Mariana Costa",
      email: "mariana.costa@email.com",
      phone: "(91) 98444-7788",
      interest: "BUY",
      budget: 850000,
      status: "NEGOTIATING",
      notes: "Procura apartamento de 3 quartos no Umarizal ou Reduto.",
    },
  });
  const rafael = await prisma.client.create({
    data: {
      name: "Rafael Andrade",
      email: "rafael.andrade@email.com",
      phone: "(91) 99555-3322",
      interest: "RENT",
      budget: 2500,
      status: "ACTIVE",
      notes: "Quer alugar apartamento mobiliado próximo a faculdades.",
    },
  });
  const familiaLima = await prisma.client.create({
    data: {
      name: "Família Lima",
      email: "joao.lima@email.com",
      phone: "(91) 98666-1199",
      interest: "BUY",
      budget: 1300000,
      status: "ACTIVE",
      notes: "Interesse em casa em condomínio fechado.",
    },
  });

  const byCode = (code: string) => created.find((c) => c.code === code)!.id;

  const day = 24 * 60 * 60 * 1000;
  const base = new Date("2026-06-19T13:00:00");

  await prisma.visit.createMany({
    data: [
      {
        propertyId: byCode("IM-001"),
        clientId: mariana.id,
        scheduledAt: new Date(base.getTime() + 1 * day),
        status: "SCHEDULED",
        notes: "Levar planta do apartamento.",
      },
      {
        propertyId: byCode("IM-003"),
        clientId: rafael.id,
        scheduledAt: new Date(base.getTime() + 2 * day),
        status: "SCHEDULED",
      },
      {
        propertyId: byCode("IM-002"),
        clientId: familiaLima.id,
        scheduledAt: new Date(base.getTime() - 3 * day),
        status: "DONE",
        notes: "Gostaram bastante, vão avaliar proposta.",
      },
    ],
  });

  console.log(
    `Dados de exemplo criados: ${properties.length} imóveis, 3 proprietários, 3 clientes e 3 visitas.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
