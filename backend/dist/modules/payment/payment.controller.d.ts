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
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
        dueDate: Date | null;
        sessionId: string | null;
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
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
        dueDate: Date | null;
        sessionId: string | null;
    }>;
    findAllPayments(page?: string, limit?: string, status?: string): Promise<{
        payments: (({
            client: {
                firstName: string;
                lastName: string;
                email: string;
                phone: string;
                instagram: string | null;
                photoUrl: string | null;
                street: string;
                city: string;
                state: string;
                zipCode: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
            };
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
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
            dueDate: Date | null;
            sessionId: string | null;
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
                email: string;
                phone: string;
                instagram: string | null;
                photoUrl: string | null;
                street: string;
                city: string;
                state: string;
                zipCode: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
            };
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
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
            dueDate: Date | null;
            sessionId: string | null;
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOnePayment(id: string): Promise<({
        client: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
        dueDate: Date | null;
        sessionId: string | null;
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
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
        dueDate: Date | null;
        sessionId: string | null;
    }>;
    updatePaymentStatus(id: string, { status }: {
        status: string;
    }): Promise<({
        client: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
        dueDate: Date | null;
        sessionId: string | null;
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
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
        dueDate: Date | null;
        sessionId: string | null;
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
        dueDate: Date | null;
        sessionId: string | null;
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
