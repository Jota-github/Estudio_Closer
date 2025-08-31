import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed do banco de dados...");

  // Criar clientes de exemplo
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        firstName: "Ana",
        lastName: "Silva",
        email: "ana.silva@email.com",
        phone: "(11) 99999-1111",
        zipCode: "01310-100",
        street: "Avenida Paulista",
        number: "1000",
        neighborhood: "Bela Vista",
        city: "São Paulo",
        state: "SP",
        birthDate: new Date("1990-05-15"),
      },
    }),
    prisma.client.create({
      data: {
        firstName: "João",
        lastName: "Santos",
        email: "joao.santos@email.com",
        phone: "(11) 99999-2222",
        zipCode: "04567-890",
        street: "Rua das Flores",
        number: "123",
        neighborhood: "Vila Olímpia",
        city: "São Paulo",
        state: "SP",
        birthDate: new Date("1985-08-20"),
      },
    }),
    prisma.client.create({
      data: {
        firstName: "Maria",
        lastName: "Oliveira",
        email: "maria.oliveira@email.com",
        phone: "(11) 99999-3333",
        zipCode: "02345-678",
        street: "Rua da Consolação",
        number: "456",
        neighborhood: "Consolação",
        city: "São Paulo",
        state: "SP",
        birthDate: new Date("1992-12-10"),
      },
    }),
  ]);

  console.log(`✅ Criados ${clients.length} clientes`);

  // Criar sessões de exemplo
  const sessions = await Promise.all([
    prisma.session.create({
      data: {
        clientId: clients[0].id,
        serviceType: "Ensaio Fotográfico",
        status: "COMPLETED",
        photoDeliveryStatus: "DELIVERED",
        notes: "Ensaio realizado no parque",
      },
    }),
    prisma.session.create({
      data: {
        clientId: clients[1].id,
        serviceType: "Book Corporativo",
        status: "PENDING",
        photoDeliveryStatus: "NOT_DELIVERED",
        notes: "Sessão agendada para próxima semana",
      },
    }),
    prisma.session.create({
      data: {
        clientId: clients[2].id,
        serviceType: "Ensaio Familiar",
        status: "SCHEDULED",
        photoDeliveryStatus: "NOT_DELIVERED",
        notes: "Família com 2 crianças",
      },
    }),
  ]);

  console.log(`✅ Criadas ${sessions.length} sessões`);

  // Criar pagamentos de exemplo
  const payments = await Promise.all([
    prisma.payment.create({
      data: {
        clientId: clients[0].id,
        sessionId: sessions[0].id,
        amount: 850.0,
        currency: "BRL",
        status: "COMPLETED",
        method: "PIX",
        dueDate: new Date(),
      },
    }),
    prisma.payment.create({
      data: {
        clientId: clients[1].id,
        sessionId: sessions[1].id,
        amount: 1200.0,
        currency: "BRL",
        status: "PENDING",
        method: "CASH",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
      },
    }),
    prisma.payment.create({
      data: {
        clientId: clients[2].id,
        sessionId: sessions[2].id,
        amount: 950.0,
        currency: "BRL",
        status: "COMPLETED",
        method: "CREDIT_CARD",
        dueDate: new Date(),
      },
    }),
    prisma.payment.create({
      data: {
        clientId: clients[0].id,
        amount: 450.0,
        currency: "BRL",
        status: "COMPLETED",
        method: "PIX",
        dueDate: new Date(),
      },
    }),
    prisma.payment.create({
      data: {
        clientId: clients[1].id,
        amount: 750.0,
        currency: "BRL",
        status: "PENDING",
        method: "BANK_TRANSFER",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 dias
      },
    }),
  ]);

  console.log(`✅ Criados ${payments.length} pagamentos`);

  console.log("🎉 Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("❌ Erro durante o seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
