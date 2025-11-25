// API Configuration for Tunisie Telecom Frontend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Agency {
  _id: string;
  name: string;
  address: string;
  phone: string;
  email?: string;
  governorate: string;
  delegation: string;
  location: {
    coordinates: [number, number]; // [longitude, latitude]
  };
  services: string[];
  openingHours: {
    monday: { open: string; close: string };
    tuesday: { open: string; close: string };
    wednesday: { open: string; close: string };
    thursday: { open: string; close: string };
    friday: { open: string; close: string };
    saturday: { open: string; close: string };
    sunday: { open: string; close: string };
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reclamation {
  _id: string;
  user: User;
  subject: string;
  description: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Pending' | 'In Progress' | 'Resolved' | 'Closed';
  agency?: Agency;
  attachments?: {
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
    url: string;
  }[];
  response?: {
    message: string;
    respondedBy: User;
    respondedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

// API Client Class
class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.loadToken();
  }

  private loadToken() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}`,
        };
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: 'Network error. Please check your connection.',
      };
    }
  }

  // Authentication methods
  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data) {
      this.token = response.data.token;
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('is_admin', response.data.user.role === 'admin' ? 'true' : 'false');
      }
    }

    return response;
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data) {
      this.token = response.data.token;
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('is_admin', response.data.user.role === 'admin' ? 'true' : 'false');
      }
    }

    return response;
  }

  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return this.request<{ user: User }>('/auth/me');
  }

  logout() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      localStorage.removeItem('is_admin');
    }
  }

  // Agency methods
  async getAgencies(params?: {
    region?: string;
    etat?: string;
    service?: string;
  }): Promise<ApiResponse<{ count: number; data: Agency[] }>> {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return this.request<{ count: number; data: Agency[] }>(`/agencies${queryString}`);
  }

  async getAgency(id: number): Promise<ApiResponse<Agency>> {
    return this.request<Agency>(`/agencies/${id}`);
  }

  // Reclamation methods
  async createReclamation(reclamationData: {
    subject: string;
    description: string;
    category: string;
    priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
    agency?: string;
  }): Promise<ApiResponse<Reclamation>> {
    return this.request<Reclamation>('/reclamations', {
      method: 'POST',
      body: JSON.stringify(reclamationData),
    });
  }

  async getMyReclamations(): Promise<ApiResponse<{ count: number; data: Reclamation[] }>> {
    return this.request<{ count: number; data: Reclamation[] }>('/reclamations/my');
  }

  async getReclamation(id: string): Promise<ApiResponse<Reclamation>> {
    return this.request<Reclamation>(`/reclamations/${id}`);
  }

  async updateReclamation(id: string, updates: {
    subject?: string;
    description?: string;
    category?: string;
    priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  }): Promise<ApiResponse<Reclamation>> {
    return this.request<Reclamation>(`/reclamations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Admin methods
  async getAdminDashboard(): Promise<ApiResponse<{
    overview: any;
    byType: any[];
    byAgency: any[];
    recent: Reclamation[];
  }>> {
    return this.request('/admin/dashboard');
  }

  async getAdminReclamations(params?: {
    status?: string;
    priority?: string;
    type_reclamation?: string;
    agency_id?: number;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Reclamation[]>> {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return this.request<Reclamation[]>(`/admin/reclamations${queryString}`);
  }

  async updateReclamationStatus(
    id: number,
    status: 'pending' | 'in_progress' | 'resolved',
    admin_notes?: string
  ): Promise<ApiResponse<Reclamation>> {
    return this.request<Reclamation>(`/reclamations/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, admin_notes }),
    });
  }

  async updateReclamation(
    id: number,
    updates: {
      status?: 'pending' | 'in_progress' | 'resolved';
      priority?: 'low' | 'medium' | 'high' | 'urgent';
      admin_notes?: string;
    }
  ): Promise<ApiResponse<Reclamation>> {
    return this.request<Reclamation>(`/admin/reclamations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }
}

// Create and export API client instance
export const api = new ApiClient(API_BASE_URL);

// Export individual methods for convenience
export const {
  register,
  login,
  getCurrentUser,
  logout,
  getAgencies,
  getAgency,
  createReclamation,
  getMyReclamations,
  getReclamation,
  updateReclamation,
  getAdminDashboard,
  getAdminReclamations,
  respondToReclamation,
  updateReclamationStatus,
  getAdminUsers,
  updateUser,
  deleteUser,
  createAgency,
  updateAgency,
  deleteAgency,
} = api;
