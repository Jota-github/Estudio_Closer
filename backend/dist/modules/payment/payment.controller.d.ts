import { PrismaService } from '../../repositories/PrismaService';
export declare class PaymentController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createPayment(createPaymentData: {
        amount: number;
        currency: string;
        status: string;
        method: string;
        dueDate?: string;
        clientId: string;
        sessionId?: string;
    }): Promise<({
        client: {
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }) | {
        client: {
            name: {
                firstName: string;
                lastName: string;
            };
            address: {
                street: string;
                city: string;
                state: string;
                zipCode: string;
            };
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }>;
    findAllPayments(page?: string, limit?: string, status?: string): Promise<{
        payments: (({
            client: {
                firstName: string;
                lastName: string;
                street: string;
                city: string;
                state: string;
                zipCode: string;
                email: string;
                phone: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
            };
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                date: Date;
                duration: number;
                status: string;
                serviceType: string;
                photoDeliveryStatus: string;
                clientId: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date;
            sessionId: string;
        }) | {
            client: {
                name: {
                    firstName: string;
                    lastName: string;
                };
                address: {
                    street: string;
                    city: string;
                    state: string;
                    zipCode: string;
                };
                firstName: string;
                lastName: string;
                street: string;
                city: string;
                state: string;
                zipCode: string;
                email: string;
                phone: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
            };
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                date: Date;
                duration: number;
                status: string;
                serviceType: string;
                photoDeliveryStatus: string;
                clientId: string;
            };
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date;
            sessionId: string;
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOnePayment(id: string): Promise<({
        client: {
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }) | {
        client: {
            name: {
                firstName: string;
                lastName: string;
            };
            address: {
                street: string;
                city: string;
                state: string;
                zipCode: string;
            };
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }>;
    updatePaymentStatus(id: string, { status }: {
        status: string;
    }): Promise<({
        client: {
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }) | {
        client: {
            name: {
                firstName: string;
                lastName: string;
            };
            address: {
                street: string;
                city: string;
                state: string;
                zipCode: string;
            };
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }>;
    removePayment(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        clientId: string;
        amount: number;
        currency: string;
        method: string;
        dueDate: Date;
        sessionId: string;
    }>;
    removeAllPayments(): Promise<{
        message: string;
    }>;
    getTotalAmountPending(): Promise<{
        totalAmount: number;
    }>;
    getTotalAmountPaid(): Promise<{
        totalAmount: number;
    }>;
    getTotalAmountCancelled(): Promise<{
        totalAmount: number;
    }>;
    getTotalAmountRefunded(): Promise<{
        totalAmount: number;
    }>;
}
