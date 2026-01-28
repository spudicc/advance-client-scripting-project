import axios from "axios";

const API_BASE_URL = "http://localhost:3000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

class AuthService {
  async login(email, password) {
    const response = await apiClient.post("/auth/login", { email, password });
    const { access_token } = response.data;
    localStorage.setItem("token", access_token);
    return response.data;
  }

  async register(userData) {
    const response = await apiClient.post("/auth/register", userData);
    return response.data;
  }

  logout() {
    localStorage.removeItem("token");
  }

  isAuthenticated() {
    return !!localStorage.getItem("token");
  }

  getToken() {
    return localStorage.getItem("token");
  }
}

class CustomerService {
  async getAll() {
    const response = await apiClient.get("/Customer");
    return response.data;
  }

  async getById(id) {
    const response = await apiClient.get(`/Customer/${id}`);
    return response.data;
  }

  async create(customer) {
    const response = await apiClient.post("/Customer", customer);
    return response.data;
  }

  async update(id, customer) {
    const response = await apiClient.put(`/Customer/${id}`, customer);
    return response.data;
  }

  async delete(id) {
    const response = await apiClient.delete(`/Customer/${id}`);
    return response.data;
  }
}

class CityService {
  async getAll() {
    const response = await apiClient.get("/City");
    return response.data;
  }

  async getById(id) {
    const response = await apiClient.get(`/City/${id}`);
    return response.data;
  }
}

class BillService {
  async getAll() {
    const response = await apiClient.get("/Bill");
    return response.data;
  }

  async getById(id) {
    const response = await apiClient.get(`/Bill/${id}`);
    return response.data;
  }

  async getByCustomerId(customerId) {
    const response = await apiClient.get(`/Bill?customerId=${customerId}`);
    return response.data;
  }

  async create(bill) {
    const response = await apiClient.post("/Bill", bill);
    return response.data;
  }

  async update(id, bill) {
    const response = await apiClient.put(`/Bill/${id}`, bill);
    return response.data;
  }

  async delete(id) {
    const response = await apiClient.delete(`/Bill/${id}`);
    return response.data;
  }
}

class ItemService {
  async getAll() {
    const response = await apiClient.get("/Item");
    return response.data;
  }

  async getByBillId(billId) {
    const response = await apiClient.get(`/Item?billId=${billId}`);
    return response.data;
  }

  async create(item) {
    const response = await apiClient.post("/Item", item);
    return response.data;
  }

  async update(id, item) {
    const response = await apiClient.put(`/Item/${id}`, item);
    return response.data;
  }

  async delete(id) {
    const response = await apiClient.delete(`/Item/${id}`);
    return response.data;
  }
}

class ProductService {
  async getAll() {
    const response = await apiClient.get("/Product");
    return response.data;
  }

  async getById(id) {
    const response = await apiClient.get(`/Product/${id}`);
    return response.data;
  }
}

export const authService = new AuthService();
export const customerService = new CustomerService();
export const cityService = new CityService();
export const billService = new BillService();
export const itemService = new ItemService();
export const productService = new ProductService();

export default apiClient;
