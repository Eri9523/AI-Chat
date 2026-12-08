import type { components } from "./schema";

export type Conversation = components["schemas"]["ConversationResponse"];
export type Message = components["schemas"]["MessageResponse"];
// Login and register responses are untyped in the OpenAPI schema.
export type AuthResponse = { access_token: string; refresh_token: string; user: Record<string, unknown> };

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

async function request<T>(path: string, { method = "GET", token, body }: { method?: string; token?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(typeof data?.detail === "string" ? data.detail : `Request failed with ${response.status}`);
  }
  return data as T;
}

const conversationPath = (id: string) => `/api/ai/conversations/${encodeURIComponent(id)}`;

export const login = (email: string, password: string) =>
  request<AuthResponse>("/api/auth/login", { method: "POST", body: { email, password } });

export const register = (name: string, email: string, password: string) =>
  request<AuthResponse>("/api/auth/register", { method: "POST", body: { name, email, password } });

export const listConversations = (token: string) =>
  request<Conversation[]>("/api/ai/conversations", { token });

export const createConversation = (token: string, title: string) =>
  request<Conversation>("/api/ai/conversations", { method: "POST", token, body: { title } });

export const listMessages = (token: string, conversationId: string) =>
  request<Message[]>(`${conversationPath(conversationId)}/messages`, { token });

export const sendMessage = (token: string, conversationId: string, content: string) =>
  request<Message>(`${conversationPath(conversationId)}/messages`, { method: "POST", token, body: { content } });
