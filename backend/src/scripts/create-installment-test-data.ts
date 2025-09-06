import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Criando dados de teste com parcelas...');

  // Criar cliente de teste
  const client = await prisma.client.create({
    data: {
      firstName: 'Maria',
      lastName: 'Silva',
      email: 'maria.test@email.com',
      phone: '(11) 99999-9999',
      street: 'Rua das Flores, 123',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234-567',
    },
  });

  // Criar sessão
  const session = await prisma.session.create({
    data: {
      status: 'COMPLETED',
      serviceType: 'CASAMENTO',
      photoDeliveryStatus: 'DELIVERED',
      clientId: client.id,
    },
  });

  // Criar pagamentos parcelados (3 parcelas de cartão)
  const parentPayment = await prisma.payment.create({
    data: {
      amount: 1200.00,
      status: 'COMPLETED',
      method: 'CREDIT_CARD',
      sessionId: session.id,
      clientId: client.id,
      installmentNumber: 1,
      totalInstallments: 3,
      dueDate: new Date('2025-07-06'),
      createdAt: new Date('2025-07-06'),
    },
  });

  await prisma.payment.create({
    data: {
      amount: 1200.00,
      status: 'COMPLETED',
      method: 'CREDIT_CARD',
      sessionId: session.id,
      clientId: client.id,
      parentPaymentId: parentPayment.id,
      installmentNumber: 2,
      totalInstallments: 3,
      dueDate: new Date('2025-08-06'),
      createdAt: new Date('2025-08-06'),
    },
  });

  await prisma.payment.create({
    data: {
      amount: 1200.00,
      status: 'PENDING',
      method: 'CREDIT_CARD',
      sessionId: session.id,
      clientId: client.id,
      parentPaymentId: parentPayment.id,
      installmentNumber: 3,
      totalInstallments: 3,
      dueDate: new Date('2025-09-06'),
    },
  });

  // Criar outro cliente com pagamento PIX
  const client2 = await prisma.client.create({
    data: {
      firstName: 'João',
      lastName: 'Santos',
      email: 'joao.test@email.com',
      phone: '(11) 88888-8888',
      street: 'Av. Paulista, 456',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234-567',
    },
  });

  const session2 = await prisma.session.create({
    data: {
      status: 'COMPLETED',
      serviceType: 'NEWBORN',
      photoDeliveryStatus: 'DELIVERED',
      clientId: client2.id,
    },
  });

  await prisma.payment.create({
    data: {
      amount: 800.00,
      status: 'COMPLETED',
      method: 'PIX',
      sessionId: session2.id,
      clientId: client2.id,
      dueDate: new Date('2025-09-01'),
      createdAt: new Date('2025-09-01'),
    },
  });

  console.log('✅ Dados de teste criados com sucesso!');
  console.log('- Cliente 1: Maria Silva com pagamento parcelado (3x)');
  console.log('- Cliente 2: João Santos com pagamento PIX');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
