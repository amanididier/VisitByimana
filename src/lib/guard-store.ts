import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Guard {
  id: string;
  name: string;
  phone: string | null;
}

const ACTIVE_KEY = "visit-byimana:active-guard:v1";
const EVENT = "visit-byimana:guard-update";

export function getActiveGuard(): Guard | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_KEY);
    return raw ? (JSON.parse(raw) as Guard) : null;
  } catch {
    return null;
  }
}

export function setActiveGuard(g: Guard | null) {
  if (typeof window === "undefined") return;
  if (g) window.localStorage.setItem(ACTIVE_KEY, JSON.stringify(g));
  else window.localStorage.removeItem(ACTIVE_KEY);
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useActiveGuard() {
  const [guard, setGuard] = useState<Guard | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setGuard(getActiveGuard());
    setHydrated(true);
    const h = () => setGuard(getActiveGuard());
    window.addEventListener(EVENT, h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener(EVENT, h);
      window.removeEventListener("storage", h);
    };
  }, []);

  return { guard, hydrated, setGuard: setActiveGuard };
}

export function useGuards() {
  const [guards, setGuards] = useState<Guard[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data } = await supabase
      .from("guards")
      .select("id, name, phone")
      .order("name");
    if (data) setGuards(data as Guard[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { guards, loading, refresh };
}

export async function registerGuard(name: string, pin: string, phone?: string) {
  const { data, error } = await supabase
    .from("guards")
    .insert({ name: name.trim(), pin, phone: phone?.trim() || null })
    .select("id, name, phone")
    .single();
  if (error) throw error;
  return data as Guard;
}

export async function loginGuard(name: string, pin: string): Promise<Guard> {
  const { data, error } = await supabase
    .from("guards")
    .select("id, name, phone, pin")
    .ilike("name", name.trim())
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Guard not found");
  if ((data as any).pin !== pin) throw new Error("Wrong PIN");
  return { id: data.id, name: data.name, phone: data.phone };
}
