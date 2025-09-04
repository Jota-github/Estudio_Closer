import axios, { AxiosError } from "axios";
import { DashboardStats, SessionFilters } from "./interfaces";
import { handleApiError } from "../utils/api-error-handler";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3244";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log("API Request:", config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error("API Request Error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    console.log("API Response:", response.status, response.config.url);
    return response;
  },
  (error: AxiosError) => {
    const apiError = handleApiError(error);
    console.error("API Error:", apiError);
    return Promise.reject(apiError);
  }
);

export type { DashboardStats };

export class ApiService {
  // Dashboard endpoints
  static async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>("/dashboard/stats");
    return response.data;
  }

  static async getRecentClients() {
    const response = await api.get("/dashboard/recent-clients");
    return response.data;
  }

  static async getPendingPayments() {
    const response = await api.get("/dashboard/pending-payments");
    return response.data;
  }

  static async getUpcomingSessions() {
    const response = await api.get("/dashboard/upcoming-sessions");
    return response.data;
  }

  // Client endpoints
  static async getQuantityOfClients(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/clients/stats/quantity"
    );
    return response.data;
  }

  static async getQuantityOfNewClientsThisMonth(): Promise<{
    quantity: number;
  }> {
    const response = await api.get<{ quantity: number }>(
      "/clients/stats/new-this-month"
    );
    return response.data;
  }

  static async getAllClients(page = 1, limit = 10) {
    const response = await api.get(`/clients?page=${page}&limit=${limit}`);
    return response.data;
  }

  static async getClientById(clientId: string) {
    const response = await api.get(`/clients/${clientId}`);
    return response.data;
  }

  static async updateClient(
    clientId: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      instagram?: string;
      photoUrl?: string | null;
      street?: string;
      city?: string;
      state?: string;
      zipCode?: string;
    }
  ) {
    return api.put(`/clients/${clientId}`, data);
  }

  static async deleteClient(clientId: string) {
    return api.delete(`/clients/${clientId}`);
  }

  static async getClientsWithOwingMoney() {
    const response = await api.get("/clients/with-owing-money");
    return response.data;
  }

  static async getSessionsByClient(clientId: string) {
    const response = await api.get(`/clients/${clientId}/sessions`);
    return response.data;
  }

  static async createClient(clientData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    instagram?: string | null;
    photoUrl?: string | null;
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  }) {
    const response = await api.post("/clients", clientData);
    return response.data;
  }

  static async getAddressByZipCode(zipCode: string) {
    try {
      const response = await api.get(`/clients/address/${zipCode}`, {
        // Timeout específico para CEP - 8 segundos
        timeout: 8000,
      });
      return response.data;
    } catch (error: any) {
      // Melhor tratamento de erro para CEP
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        throw new Error("TIMEOUT: Request timeout. The server might be down or slow to respond");
      } else if (error.response?.status === 404) {
        throw new Error("NOT_FOUND: CEP não encontrado");
      } else if (error.code === "ERR_NETWORK") {
        throw new Error("NETWORK_ERROR: Erro de rede. Verifique sua conexão");
      } else {
        throw error;
      }
    }
  }

  // Session endpoints
  static async getQuantityOfSessions(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/sessions/stats/quantity"
    );
    return response.data;
  }

  static async getQuantityOfSessionsThisMonth(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/sessions/stats/this-month"
    );
    return response.data;
  }

  static async getQuantityOfPendingSessions(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/sessions/stats/pending"
    );
    return response.data;
  }

  static async getQuantityOfCompletedSessions(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/sessions/stats/completed"
    );
    return response.data;
  }

  static async getQuantityOfCancelledSessions(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/sessions/stats/cancelled"
    );
    return response.data;
  }

  static async getQuantityOfRefundedSessions(): Promise<{ quantity: number }> {
    const response = await api.get<{ quantity: number }>(
      "/sessions/stats/refunded"
    );
    return response.data;
  }

  static async getAllSessions(
    filters?: SessionFilters & { page?: number; limit?: number }
  ) {
    const params = new URLSearchParams();

    if (filters?.status) params.append("status", filters.status);
    if (filters?.serviceType) params.append("serviceType", filters.serviceType);
    if (filters?.clientId) params.append("clientId", filters.clientId);

    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await api.get(`/sessions?${params.toString()}`);
    return response.data;
  }

  static async getSessionById(id: string) {
    const response = await api.get(`/sessions/${id}`);
    return response.data;
  }

  static async createSession(sessionData: {
    status: string;
    serviceType: string;
    photoDeliveryStatus?: string;
    clientId: string;
  }) {
    const response = await api.post("/sessions", sessionData);
    return response.data;
  }

  // Payment endpoints
  static async getAllPayments(
    page = 1,
    limit = 10,
    status?: string,
    method?: string
  ) {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("limit", limit.toString());
    if (status) params.append("status", status);
    if (method) params.append("method", method);

    const response = await api.get(`/payments?${params.toString()}`);
    return response.data;
  }

  static async getPaymentById(id: string) {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  }

  static async createPayment(paymentData: {
    amount: number;
    currency: string;
    status: string;
    method: string;
    dueDate?: string;
    installments?: number;
    clientId: string;
    sessionId?: string;
  }) {
    const response = await api.post("/payments", paymentData);
    return response.data;
  }

  static async getTotalAmountPending(): Promise<{ totalAmount: number }> {
    const response = await api.get<{ totalAmount: number }>(
      "/payments/stats/pending-amount"
    );
    return response.data;
  }

  static async getTotalAmountPaid(): Promise<{ totalAmount: number }> {
    const response = await api.get<{ totalAmount: number }>(
      "/payments/stats/paid-amount"
    );
    return response.data;
  }

  static async getTotalAmountCancelled(): Promise<{ totalAmount: number }> {
    const response = await api.get<{ totalAmount: number }>(
      "/payments/stats/cancelled-amount"
    );
    return response.data;
  }

  static async getTotalAmountRefunded(): Promise<{ totalAmount: number }> {
    const response = await api.get<{ totalAmount: number }>(
      "/payments/stats/refunded-amount"
    );
    return response.data;
  }

  static async updatePaymentStatus(id: string, status: string) {
    const response = await api.patch(`/payments/${id}/status`, { status });
    return response.data;
  }

  static async getCreditCardPayments() {
    const response = await api.get("/payments/credit-card");
    return response.data;
  }

  // Invoice endpoints
  static async getAllInvoices(page = 1, limit = 10, status?: string) {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("limit", limit.toString());
    if (status) params.append("status", status);

    const response = await api.get(`/invoices?${params.toString()}`);
    return response.data;
  }

  static async getInvoiceById(id: string) {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  }

  static async createInvoice(invoiceData: {
    clientId: string;
    sessionId?: string;
    amount: number;
    currency: string;
    dueDate: string;
    description: string;
  }) {
    const response = await api.post("/invoices", invoiceData);
    return response.data;
  }

  static async updateInvoiceStatus(id: string, status: string) {
    const response = await api.patch(`/invoices/${id}/status`, { status });
    return response.data;
  }

  static async downloadInvoicePDF(id: string) {
    const response = await api.get(`/invoices/${id}/download`, {
      responseType: "blob",
    });
    return response.data;
  }

  static async sendInvoiceByEmail(id: string, email: string) {
    const response = await api.post(`/invoices/${id}/send-email`, { email });
    return response.data;
  }

  static async sendInvoiceByWhatsApp(id: string, phone: string) {
    const response = await api.post(`/invoices/${id}/send-whatsapp`, { phone });
    return response.data;
  }

  // Session management
  static async updateSessionStatus(id: string, status: string) {
    const response = await api.patch(`/sessions/${id}/status`, { status });
    return response.data;
  }

  static async updateSessionPhotoDeliveryStatus(
    id: string,
    photoDeliveryStatus: string
  ) {
    const response = await api.patch(`/sessions/${id}/photo-delivery-status`, {
      photoDeliveryStatus,
    });
    return response.data;
  }

  // Report endpoints
  static async getRevenueByMonth(year?: number) {
    const params = year ? `?year=${year}` : "";
    const response = await api.get(`/reports/revenue-by-month${params}`);
    return response.data;
  }

  static async getMonthlyServiceDistribution(year?: number) {
    const params = year ? `?year=${year}` : "";
    const response = await api.get(
      `/reports/monthly-service-distribution${params}`
    );
    return response.data;
  }

  static async getServiceTypeStats() {
    const response = await api.get("/reports/service-type-stats");
    return response.data;
  }

  static async getTopClients(limit = 10) {
    const response = await api.get(`/reports/top-clients?limit=${limit}`);
    return response.data;
  }

  static async getSystemMetrics() {
    const response = await api.get("/reports/system-metrics");
    return response.data;
  }

  static async getResumoRelatorio() {
    const response = await api.get("/reports/resumo");
    return response.data;
  }

  static async getPaymentsByMethod(params?: {
    year?: number;
    startDate?: string;
    endDate?: string;
    status?: string;
  }) {
    const search = new URLSearchParams();
    if (params?.year) search.append("year", String(params.year));
    if (params?.startDate) search.append("startDate", params.startDate);
    if (params?.endDate) search.append("endDate", params.endDate);
    if (params?.status) search.append("status", params.status);
    const qs = search.toString();
    const response = await api.get(
      `/reports/payments-by-method${qs ? `?${qs}` : ""}`
    );
    return response.data as Array<{
      method: string;
      count: number;
      amount: number;
    }>;
  }

  // System configuration
  static async getSystemConfig() {
    const response = await api.get("/system/config");
    return response.data;
  }

  static async updateSystemConfig(config: any) {
    const response = await api.put("/system/config", config);
    return response.data;
  }

  // Service types
  static async getServiceTypes() {
    const response = await api.get("/service-types");
    return response.data;
  }

  static async createServiceType(serviceType: any) {
    const response = await api.post("/service-types", serviceType);
    return response.data;
  }

  static async updateServiceType(id: string, serviceType: any) {
    const response = await api.put(`/service-types/${id}`, serviceType);
    return response.data;
  }

  static async deleteServiceType(id: string) {
    const response = await api.delete(`/service-types/${id}`);
    return response.data;
  }

  // User management
  static async getUsers() {
    const response = await api.get("/users");
    return response.data;
  }

  static async createUser(user: any) {
    const response = await api.post("/users", user);
    return response.data;
  }

  static async updateUser(id: string, user: any) {
    const response = await api.put(`/users/${id}`, user);
    return response.data;
  }

  static async deleteUser(id: string) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }

  // Email templates
  static async getEmailTemplates() {
    const response = await api.get("/email-templates");
    return response.data;
  }

  static async updateEmailTemplates(templates: any) {
    const response = await api.put("/email-templates", templates);
    return response.data;
  }
}

export default api;
