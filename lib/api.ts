const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("cdms_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json();

  // Stale / invalid token — clear session and bounce to login
  if (res.status === 401 || res.status === 403) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("cdms_token");
      localStorage.removeItem("cdms_user");
      window.location.href = "/login";
    }
    throw new Error(data.error ?? "Session expired. Please log in again.");
  }

  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

// Auth
export const login = (email: string, password: string) =>
  request<{ token: string; user: { id: string; email: string; role: string } }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const register = (email: string, password: string, name: string, phone: string) =>
  request("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, name, phone }) });

// Campaigns
export const getCampaigns = () => request<Campaign[]>("/api/campaigns");
export const getCampaign = (id: string) => request<{ campaign: Campaign; available_balance: number }>(`/api/campaigns/${id}`);
export const getMyCampaigns = () => request<Campaign[]>("/api/campaigns/mine");
export const getAllCampaigns = () => request<Campaign[]>("/api/campaigns/all");
export const createCampaign = (body: Partial<Campaign>) =>
  request<Campaign>("/api/campaigns", { method: "POST", body: JSON.stringify(body) });
export const approveCampaign = (id: string) =>
  request(`/api/campaigns/${id}/approve`, { method: "PATCH" });
export const setCampaignStatus = (id: string, status: string) =>
  request(`/api/campaigns/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const getCampaignDonations = (id: string) =>
  request<Donation[]>(`/api/campaigns/${id}/donations`);

// Donations
export const donateMoney = (body: object) =>
  request("/api/donations/money", { method: "POST", body: JSON.stringify(body) });
export const donateGoods = (body: object) =>
  request("/api/donations/goods", { method: "POST", body: JSON.stringify(body) });
export const getMyDonations = () => request<Donation[]>("/api/donations/mine");

// Distributions
export const createDistribution = (body: object) =>
  request("/api/distributions", { method: "POST", body: JSON.stringify(body) });
export const getPendingDistributions = () => request<Distribution[]>("/api/distributions/pending");
export const getMyDistributions = () => request<Distribution[]>("/api/distributions/mine");
export const getBeneficiaries = () => request<Beneficiary[]>("/api/distributions/beneficiaries");
export const approveDistribution = (id: string) =>
  request(`/api/distributions/${id}/approve`, { method: "PATCH" });
export const rejectDistribution = (id: string) =>
  request(`/api/distributions/${id}/reject`, { method: "PATCH" });

// Volunteers
export const getVolunteerProjects = () => request<VolunteerProject[]>("/api/volunteer-projects");
export const applyVolunteer = (body: object) =>
  request("/api/volunteer-applications", { method: "POST", body: JSON.stringify(body) });
export const getMyApplications = () => request<VolunteerApplication[]>("/api/volunteer-applications/mine");

// Admin
export const getAdminUsers = () => request<User[]>("/api/admin/users");
export const setUserStatus = (id: string, status: string) =>
  request(`/api/admin/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const getAuditLogs = () => request<AuditLog[]>("/api/admin/audit-logs");
export const getFlaggedUsers = () => request<User[]>("/api/admin/flagged-violations");
export const getModerationStatus = () => request<{ simulation_mode: boolean }>("/api/admin/moderation/status");
export const toggleModeration = () => request<{ simulation_mode: boolean }>("/api/admin/moderation/toggle", { method: "PATCH" });

// Types
export interface Campaign {
  id: string; organizer_id: string; title: string; description: string;
  goal_amount: number; collected_amount: number; reserved_amount: number;
  status: string; start_date: string; end_date: string; cover_image_url: string; created_at: string;
}
export interface Donation {
  id: string; campaign_id: string; amount: number; currency: string;
  date: string; status: string; display_name: string;
}
export interface Distribution {
  id: string; campaign_id: string; organizer_id: string; beneficiary_id: string;
  date: string; monetary_amount: number; status: string; notes: string; created_at: string;
}
export interface Beneficiary { id: string; name: string; type: string; location: string; }
export interface User {
  id: string; email: string; role: string; account_status: string; violation_count: number; created_at: string;
}
export interface AuditLog {
  id: string; timestamp: string; action: string; actor_identity: string; target_entity_id: string; details: string;
}
export interface VolunteerProject {
  id: string; title: string; description: string; location: string; status: string;
  calendars?: ProjectCalendar[];
}
export interface ProjectCalendar {
  id: string; date: string; capacity: number; filled_spots: number; roles_needed: string;
}
export interface VolunteerApplication {
  id: string; volunteer_project_id: string; status: string; applied_at: string;
}
