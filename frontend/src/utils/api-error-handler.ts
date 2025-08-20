import { AxiosError } from "axios";

export interface ApiError {
  message: string;
  status?: number;
  statusText?: string;
  details?: any;
}

export function handleApiError(error: AxiosError): ApiError {
  console.error("API Error Details:", {
    message: error.message,
    status: error.response?.status,
    statusText: error.response?.statusText,
    data: error.response?.data,
    config: {
      url: error.config?.url,
      method: error.config?.method,
      baseURL: error.config?.baseURL,
    },
  });

  // Network errors
  if (error.code === "ECONNABORTED") {
    return {
      message: "Request timeout. The server might be down or slow to respond.",
      status: 408,
    };
  }

  if (error.code === "ERR_NETWORK") {
    return {
      message:
        "Network error. Please check your internet connection and ensure the backend server is running.",
      status: 0,
    };
  }

  // HTTP errors
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data as any;

    switch (status) {
      case 400:
        return {
          message:
            data?.message || "Bad request. Please check your input data.",
          status,
          statusText: error.response.statusText,
          details: data,
        };
      case 401:
        return {
          message: "Unauthorized. Please check your credentials.",
          status,
          statusText: error.response.statusText,
        };
      case 403:
        return {
          message:
            "Forbidden. You don't have permission to access this resource.",
          status,
          statusText: error.response.statusText,
        };
      case 404:
        return {
          message: "Resource not found. The requested data doesn't exist.",
          status,
          statusText: error.response.statusText,
        };
      case 422:
        return {
          message:
            data?.message || "Validation error. Please check your input data.",
          status,
          statusText: error.response.statusText,
          details: data,
        };
      case 500:
        return {
          message: "Internal server error. Please try again later.",
          status,
          statusText: error.response.statusText,
        };
      default:
        return {
          message:
            data?.message ||
            `Server error (${status}). Please try again later.`,
          status,
          statusText: error.response.statusText,
          details: data,
        };
    }
  }

  // Default error
  return {
    message: error.message || "An unexpected error occurred.",
    details: error,
  };
}

export function isNetworkError(error: AxiosError): boolean {
  return (
    !error.response &&
    (error.code === "ERR_NETWORK" || error.code === "ECONNABORTED")
  );
}

export function isServerError(error: AxiosError): boolean {
  return error.response?.status ? error.response.status >= 500 : false;
}

export function isClientError(error: AxiosError): boolean {
  return error.response?.status
    ? error.response.status >= 400 && error.response.status < 500
    : false;
}
