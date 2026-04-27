import { useEffect, useState, useCallback } from "react";

export type VisitorType = "Student" | "Staff" | "Other";
export type VisitorPurpose =
  | "Parent visit"
  | "Delivery"
  | "Official business"
  | "Maintenance"
  | "Other";

export interface VisitorRecord {
  id: string;
  fullName: string;
  idNumber: string;
  phone: string;
  visitingType: VisitorType;
  personName: string;
  classRole: string;
  purpose: VisitorPurpose;
  enteredAt: string; // ISO
  leftAt: string | null;
  status: "inside" | "left";
}

const STORAGE_KEY = "visit-byimana:records:v2";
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

  const addVisitor = useCallback(
    (data: Omit<VisitorRecord, "id" | "status" | "enteredAt" | "leftAt">) => {
      const next: VisitorRecord = {
        ...data,
        id: crypto.randomUUID(),
        status: "inside",
        enteredAt: new Date().toISOString(),
        leftAt: null,
      };
      write([next, ...read()]);
      return next;
    },
    []
  );

  const markLeft = useCallback((id: string) => {
    const updated = read().map((r) =>
      r.id === id
        ? { ...r, status: "left" as const, leftAt: new Date().toISOString() }
        : r
    );
    write(updated);
  }, []);

  return { records, hydrated, addVisitor, markLeft };
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatHeaderDate(d: Date = new Date()) {
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function isToday(iso: string) {
  const d = new Date(iso);
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}