export declare class AppController {
    constructor();
    getDocs(): void;
    getHealth(): {
        status: string;
        timestamp: string;
        service: string;
    };
}
