"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Iniciando seed do banco de dados...');
    const client1 = await prisma.client.create({
        data: {
            firstName: 'Maria',
            lastName: 'Silva',
            email: 'maria.silva@email.com',
            phone: '(11) 99999-9999',
            street: 'Rua das Flores, 123',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01234-567',
        },
    });
    const client2 = await prisma.client.create({
        data: {
            firstName: 'João',
            lastName: 'Santos',
            email: 'joao.santos@email.com',
            phone: '(11) 88888-8888',
            street: 'Av. Paulista, 456',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01310-000',
        },
    });
    const client3 = await prisma.client.create({
        data: {
            firstName: 'Ana',
            lastName: 'Costa',
            email: 'ana.costa@email.com',
            phone: '(11) 77777-7777',
            street: 'Rua Augusta, 789',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01212-000',
        },
    });
    console.log('✅ Clientes criados:', { client1: client1.id, client2: client2.id, client3: client3.id });
    const session1 = await prisma.session.create({
        data: {
            date: new Date('2025-01-15'),
            duration: 120,
            status: 'COMPLETED',
            serviceType: 'CASAMENTO',
            photoDeliveryStatus: 'DELIVERED',
            clientId: client1.id,
        },
    });
    const session2 = await prisma.session.create({
        data: {
            date: new Date('2025-01-20'),
            duration: 90,
            status: 'PENDING',
            serviceType: 'ENSAIO_FEMININO',
            photoDeliveryStatus: 'NOT_DELIVERED',
            clientId: client2.id,
        },
    });
    const session3 = await prisma.session.create({
        data: {
            date: new Date('2025-02-01'),
            duration: 60,
            status: 'SCHEDULED',
            serviceType: 'NEWBORN',
            photoDeliveryStatus: 'NOT_DELIVERED',
            clientId: client3.id,
        },
    });
    console.log('✅ Sessões criadas:', { session1: session1.id, session2: session2.id, session3: session3.id });
    const payment1 = await prisma.payment.create({
        data: {
            amount: 1500.00,
            currency: 'BRL',
            status: 'COMPLETED',
            method: 'PIX',
            dueDate: new Date('2025-01-10'),
            clientId: client1.id,
            sessionId: session1.id,
        },
    });
    const payment2 = await prisma.payment.create({
        data: {
            amount: 800.00,
            currency: 'BRL',
            status: 'PENDING',
            method: 'CARTAO_CREDITO',
            dueDate: new Date('2025-01-25'),
            clientId: client2.id,
            sessionId: session2.id,
        },
    });
    const payment3 = await prisma.payment.create({
        data: {
            amount: 1200.00,
            currency: 'BRL',
            status: 'PENDING',
            method: 'BOLETO',
            dueDate: new Date('2025-02-05'),
            clientId: client3.id,
            sessionId: session3.id,
        },
    });
    console.log('✅ Pagamentos criados:', { payment1: payment1.id, payment2: payment2.id, payment3: payment3.id });
    console.log('🎉 Seed concluído com sucesso!');
}
main()
    .catch((e) => {
    console.error('❌ Erro durante o seed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
