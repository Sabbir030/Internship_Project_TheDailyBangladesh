import type {
  ActivityLog,
  Category,
  Comment,
  Message,
  NewsPost,
  Notification,
  SiteSettings,
  User,
} from "./types";

const API_BASE = "/api";

export interface BootstrapPayload {
  users: User[];
  categories: Category[];
  posts: NewsPost[];
  comments: Comment[];
  notifications: Notification[];
  messages: Message[];
  activityLogs: ActivityLog[];
  settings: SiteSettings;
}

export async function fetchBootstrap(): Promise<BootstrapPayload | null> {
  const response = await fetch(`${API_BASE}/bootstrap`);
  if (!response.ok) return null;
  const body = await response.json();
  return (body?.data as BootstrapPayload) ?? null;
}

export async function syncSnapshot(payload: BootstrapPayload): Promise<void> {
  const response = await fetch(`${API_BASE}/sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Sync failed: ${response.status}`);
  }
}

