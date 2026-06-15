import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 12);

  await prisma.user.upsert({
    where: { email: "admin@connectionstree.com" },
    update: {},
    create: {
      email: "admin@connectionstree.com",
      passwordHash,
      name: "Admin Connections Tree",
    },
  });

  // Seed sample contacts
  const contacts = await Promise.all([
    prisma.contact.create({
      data: {
        firstName: "Ana",
        lastName: "Oliveira",
        email: "ana.oliveira@email.com",
        phone: "+55 11 99999-0001",
        source: "website",
        status: "qualified",
        stage: "consideration",
        budget: 850000,
        propertyInterest: "buy",
        city: "São Paulo",
        state: "SP",
        tags: JSON.stringify(["VIP", "apartamento", "zona-sul"]),
      },
    }),
    prisma.contact.create({
      data: {
        firstName: "Carlos",
        lastName: "Mendes",
        email: "carlos.mendes@empresa.com",
        phone: "+55 11 98888-0002",
        source: "referral",
        status: "negotiating",
        stage: "intent",
        budget: 1200000,
        propertyInterest: "buy",
        city: "São Paulo",
        state: "SP",
        occupation: "Empresário",
        tags: JSON.stringify(["quente", "comercial"]),
      },
    }),
    prisma.contact.create({
      data: {
        firstName: "Juliana",
        lastName: "Santos",
        email: "ju.santos@gmail.com",
        phone: "+55 21 97777-0003",
        source: "portal",
        status: "contacted",
        stage: "interest",
        budget: 3500,
        propertyInterest: "rent",
        city: "Rio de Janeiro",
        state: "RJ",
        tags: JSON.stringify(["aluguel", "morumbi"]),
      },
    }),
  ]);

  // Seed sample properties
  const properties = await Promise.all([
    prisma.property.create({
      data: {
        title: "Apartamento Alto Padrão - Itaim Bibi",
        type: "apartment",
        status: "available",
        listingType: "sale",
        price: 1850000,
        address: "Rua Iguatemi, 192",
        neighborhood: "Itaim Bibi",
        city: "São Paulo",
        state: "SP",
        zipCode: "01451-010",
        area: 145,
        builtArea: 120,
        bedrooms: 3,
        bathrooms: 2,
        parkingSpots: 2,
        floor: 12,
        totalFloors: 20,
        yearBuilt: 2019,
        condoFee: 1200,
        iptu: 3800,
        commission: 6,
        description: "Apartamento em andar alto com vista para a cidade, acabamento premium, cozinha planejada e varanda gourmet.",
        highlights: JSON.stringify(["varanda gourmet", "churrasqueira", "academia", "piscina", "portaria 24h"]),
        images: JSON.stringify([]),
      },
    }),
    prisma.property.create({
      data: {
        title: "Casa em Condomínio - Alphaville",
        type: "house",
        status: "available",
        listingType: "sale",
        price: 2400000,
        address: "Alameda das Garças, 45",
        neighborhood: "Alphaville",
        city: "Barueri",
        state: "SP",
        zipCode: "06474-010",
        area: 450,
        builtArea: 320,
        bedrooms: 4,
        bathrooms: 4,
        parkingSpots: 3,
        yearBuilt: 2017,
        condoFee: 2500,
        iptu: 6000,
        commission: 5,
        description: "Casa em condomínio fechado de alto padrão, com piscina privativa, área gourmet completa e jardim paisagístico.",
        highlights: JSON.stringify(["piscina privativa", "área gourmet", "jardim", "home theater", "escritório"]),
        images: JSON.stringify([]),
      },
    }),
  ]);

  // Seed deals
  await Promise.all([
    prisma.deal.create({
      data: {
        title: "Venda Apto Itaim - Ana Oliveira",
        stage: "proposal",
        value: 1850000,
        commission: 111000,
        probability: 65,
        contactId: contacts[0].id,
        propertyId: properties[0].id,
        expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.deal.create({
      data: {
        title: "Venda Casa Alphaville - Carlos Mendes",
        stage: "negotiation",
        value: 2400000,
        commission: 120000,
        probability: 80,
        contactId: contacts[1].id,
        propertyId: properties[1].id,
        expectedCloseDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  // Seed tasks
  await Promise.all([
    prisma.task.create({
      data: {
        title: "Ligar para Ana Oliveira - feedback visita",
        status: "pending",
        priority: "high",
        contactId: contacts[0].id,
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.task.create({
      data: {
        title: "Preparar proposta Carlos Mendes",
        status: "in_progress",
        priority: "urgent",
        contactId: contacts[1].id,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  // Seed appointments
  await prisma.appointment.create({
    data: {
      title: "Visita Apto Itaim - Ana Oliveira",
      type: "visit",
      status: "scheduled",
      startAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      endAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      location: "Rua Iguatemi, 192, Itaim Bibi",
      contactId: contacts[0].id,
      propertyId: properties[0].id,
    },
  });

  console.log("Seed completed successfully!");
  console.log("Login: admin@connectionstree.com / admin123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
