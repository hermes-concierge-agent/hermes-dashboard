const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7821";

function getApiKey(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("hermes_api_key");
}

export function isAuthenticated(): boolean {
  return !!getApiKey();
}

export function logout() {
  localStorage.removeItem("hermes_api_key");
  window.location.href = "/login";
}

async function apiFetch(path: string, options: RequestInit = {}) {
  const apiKey = getApiKey();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    logout();
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API error");
  }
  return res.json();
}

export async function login(password: string): Promise<string> {
  const data = await apiFetch("/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  localStorage.setItem("hermes_api_key", data.api_key);
  return data.api_key;
}

export async function getStatus() {
  return apiFetch("/status");
}

export async function getMemory() {
  return apiFetch("/memory");
}

export async function updateMemory(target: string, content: string) {
  return apiFetch("/memory", {
    method: "PUT",
    body: JSON.stringify({ target, content }),
  });
}

export async function getConfig() {
  return apiFetch("/config");
}

export async function updateConfig(content: string) {
  return apiFetch("/config", {
    method: "PUT",
    body: JSON.stringify({ content }),
  });
}

export async function getSkills() {
  return apiFetch("/skills");
}

export async function getSkill(name: string) {
  return apiFetch(`/skills/${name}`);
}

export async function getCronJobs() {
  return apiFetch("/cron");
}

export async function pauseCronJob(id: string) {
  return apiFetch(`/cron/${id}/pause`, { method: "POST" });
}

export async function resumeCronJob(id: string) {
  return apiFetch(`/cron/${id}/resume`, { method: "POST" });
}

export async function getSessions() {
  return apiFetch("/sessions");
}
