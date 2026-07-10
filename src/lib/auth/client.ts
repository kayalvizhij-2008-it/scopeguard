"use client";

import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/db/supabase";
import { generateId } from "@/lib/utils";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  ok: boolean;
  user?: AuthUser;
  error?: string;
  needsConfirmation?: boolean;
}

const LOCAL_USERS_KEY = "scopeguard.users";
const LOCAL_SESSION_KEY = "scopeguard.session";

/** ---- Local (no-Supabase) demo auth, stored in localStorage ---- */
interface LocalAccount {
  id: string;
  email: string;
  name: string;
  password: string;
}

function readLocalUsers(): LocalAccount[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalAccount[]) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function toUser(acc: LocalAccount): AuthUser {
  return { id: acc.id, email: acc.email, name: acc.name };
}

export const usingSupabaseAuth = isSupabaseConfigured;

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const supabase = getSupabaseBrowser();
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { ok: false, error: error.message };
    const u = data.user;
    if (!u) return { ok: true, needsConfirmation: true };
    return {
      ok: true,
      user: { id: u.id, email: u.email ?? email, name },
      needsConfirmation: !data.session,
    };
  }

  const users = readLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: "An account with this email already exists." };
  }
  const account: LocalAccount = { id: generateId("user"), email, name, password };
  users.push(account);
  writeLocalUsers(users);
  localStorage.setItem(LOCAL_SESSION_KEY, account.id);
  return { ok: true, user: toUser(account) };
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const supabase = getSupabaseBrowser();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    const u = data.user;
    return {
      ok: true,
      user: {
        id: u.id,
        email: u.email ?? email,
        name: String(u.user_metadata?.name ?? email.split("@")[0]),
      },
    };
  }

  const users = readLocalUsers();
  const account = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!account || account.password !== password) {
    return { ok: false, error: "Invalid email or password." };
  }
  localStorage.setItem(LOCAL_SESSION_KEY, account.id);
  return { ok: true, user: toUser(account) };
}

export async function logoutUser(): Promise<void> {
  const supabase = getSupabaseBrowser();
  if (supabase) {
    await supabase.auth.signOut();
    return;
  }
  localStorage.removeItem(LOCAL_SESSION_KEY);
}

export async function loginWithGoogle(): Promise<AuthResponse> {
  const supabase = getSupabaseBrowser();
  if (!supabase) {
    return { ok: false, error: "Google login requires Supabase to be configured." };
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/dashboard` },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function sendPasswordReset(email: string): Promise<AuthResponse> {
  const supabase = getSupabaseBrowser();
  if (supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const users = readLocalUsers();
  if (!users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: "No account found with this email." };
  }
  return { ok: true };
}

export async function restoreSession(): Promise<AuthUser | null> {
  const supabase = getSupabaseBrowser();
  if (supabase) {
    // Use getSession() first (reads from storage, no network) for fast init.
    const { data: sessionData } = await supabase.auth.getSession();
    const u = sessionData.session?.user;
    if (!u) return null;
    return {
      id: u.id,
      email: u.email ?? "",
      name: String(u.user_metadata?.name ?? u.email?.split("@")[0] ?? "User"),
    };
  }
  if (typeof window === "undefined") return null;
  const id = localStorage.getItem(LOCAL_SESSION_KEY);
  if (!id) return null;
  const account = readLocalUsers().find((u) => u.id === id);
  return account ? toUser(account) : null;
}
