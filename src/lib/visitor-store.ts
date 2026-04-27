import { useEffect, useState, useCallback } from "react";

export type VisitorPurpose = "Parent Pickup" | "Meeting" | "Delivery" | "Maintenance" | "Official" | "Other";

export interface VisitorRecord {
  id: string;
  name: string;
  nationalId: string;
  phone: string;
  purpose: VisitorPurpose;
  personToVisit: string;
  status: "inside" | "left";
  checkInAt: number;
  checkOutAt: number | null;
  synced: boolean;
}

const STORAGE_KEY = "visit-byimana:records:v1";
const EVENT = "visit-byimana:update";

function read(): VisitorRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as VisitorRecord[]) : [];
  } catch {
    return [];
  }
}

function write(records: VisitorRecord[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useVisitorRecords() {
  const [records, setRecords] = useState<VisitorRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setRecords(read());
    setHydrated(true);
    const handler = () => setRecords(read());
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const addVisitor = useCallback((data: Omit<VisitorRecord, "id" | "status" | "checkInAt" | "checkOutAt" | "synced">) => {
    const next: VisitorRecord = {
      ...data,
      id: crypto.randomUUID(),
      status: "inside",
      checkInAt: Date.now(),
      checkOutAt: null,
      synced: false,
    };
    write([next, ...read()]);
    return next;
  }, []);

  const checkOut = useCallback((id: string) => {
    const updated = read().map((r) =>
      r.id === id ? { ...r, status: "left" as const, checkOutAt: Date.now(), synced: false } : r
    );
    write(updated);
  }, []);

  const markSynced = useCallback(() => {
    const updated = read().map((r) => ({ ...r, synced: true }));
    write(updated);
  }, []);

  const clearAll = useCallback(() => write([]), []);

  return { records, hydrated, addVisitor, checkOut, markSynced, clearAll };
}

export function useOnlineStatus() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

export function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
}

export function isToday(ts: number) {
  const d = new Date(ts);
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
}