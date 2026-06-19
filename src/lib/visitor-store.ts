import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getActiveGuard } from "./guard-store";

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
  deliveredItem: string;
  enteredAt: string;
  leftAt: string | null;
  status: "inside" | "left";
  guardId?: string | null;
  guardName?: string | null;
  pending?: boolean; // true = not yet synced to cloud
}

type DbRow = {
  id: string;
  full_name: string;
  id_number: string | null;
  phone: string | null;
  visiting_type: string;
  person_name: string | null;
  class_role: string | null;
  purpose: string;
  delivered_item: string | null;
  entered_at: string;
  left_at: string | null;
  status: string;
  guard_id?: string | null;
  guard_name?: string | null;
};

const CACHE_KEY = "visit-byimana:cache:v1";
const QUEUE_KEY = "visit-byimana:queue:v1";
const EVENT = "visit-byimana:update";

type QueuedOp =
  | { type: "insert"; record: VisitorRecord }
  | { type: "leave"; id: string; leftAt: string };

function rowToRecord(r: DbRow): VisitorRecord {
  return {
    id: r.id,
    fullName: r.full_name,
    idNumber: r.id_number ?? "",
    phone: r.phone ?? "",
    visitingType: (r.visiting_type as VisitorType) ?? "Student",
    personName: r.person_name ?? "",
    classRole: r.class_role ?? "",
    purpose: (r.purpose as VisitorPurpose) ?? "Parent visit",
    deliveredItem: r.delivered_item ?? "",
    enteredAt: r.entered_at,
    leftAt: r.left_at,
    status: r.status === "left" ? "left" : "inside",
    guardId: r.guard_id ?? null,
    guardName: r.guard_name ?? null,
  };
}

function readCache(): VisitorRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as VisitorRecord[]) : [];
  } catch {
    return [];
  }
}

function writeCache(records: VisitorRecord[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CACHE_KEY, JSON.stringify(records));
  window.dispatchEvent(new CustomEvent(EVENT));
}

function readQueue(): QueuedOp[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedOp[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(q: QueuedOp[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
}

function mergeRecords(existing: VisitorRecord[], incoming: VisitorRecord[]) {
  const map = new Map<string, VisitorRecord>();
  for (const r of existing) map.set(r.id, r);
  for (const r of incoming) {
    const prev = map.get(r.id);
    // Prefer server (non-pending) over pending duplicate
    if (!prev || prev.pending) map.set(r.id, r);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.enteredAt).getTime() - new Date(a.enteredAt).getTime()
  );
}

async function flushQueue(): Promise<number> {
  if (typeof window === "undefined") return 0;
  if (!navigator.onLine) return 0;
  const queue = readQueue();
  if (queue.length === 0) return 0;
  const remaining: QueuedOp[] = [];
  let cache = readCache();

  for (const op of queue) {
    try {
      if (op.type === "insert") {
        const r = op.record;
        const { data, error } = await supabase
          .from("visitors")
          .insert({
            full_name: r.fullName,
            id_number: r.idNumber || null,
            phone: r.phone || null,
            visiting_type: r.visitingType,
            person_name: r.personName || null,
            class_role: r.classRole || null,
            purpose: r.purpose,
            delivered_item: r.deliveredItem || null,
            entered_at: r.enteredAt,
            status: r.status,
            left_at: r.leftAt,
            guard_id: r.guardId ?? null,
            guard_name: r.guardName ?? null,
          })
          .select()
          .single();
        if (error || !data) {
          remaining.push(op);
          continue;
        }
        // Replace the local pending record (old uuid) with server one
        const serverRec = rowToRecord(data as DbRow);
        cache = cache.filter((c) => c.id !== r.id);
        cache = mergeRecords(cache, [serverRec]);
        writeCache(cache);
      } else if (op.type === "leave") {
        const { error } = await supabase
          .from("visitors")
          .update({ status: "left", left_at: op.leftAt })
          .eq("id", op.id);
        if (error) {
          remaining.push(op);
          continue;
        }
      }
    } catch {
      remaining.push(op);
    }
  }

  writeQueue(remaining);
  return queue.length - remaining.length;
}

export function useVisitorRecords() {
  const [records, setRecords] = useState<VisitorRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [pendingCount, setPendingCount] = useState(0);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // initial load + cache sub
  useEffect(() => {
    setRecords(readCache());
    setPendingCount(readQueue().length);
    setHydrated(true);
    const handler = () => {
      setRecords(readCache());
      setPendingCount(readQueue().length);
    };
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  // fetch from cloud + realtime
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase
        .from("visitors")
        .select("*")
        .order("entered_at", { ascending: false })
        .limit(500);
      if (!mounted || !data) return;
      const fresh = (data as DbRow[]).map(rowToRecord);
      const merged = mergeRecords(readCache(), fresh);
      writeCache(merged);
    })();

    const ch = supabase
      .channel("visitors-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "visitors" },
        (payload) => {
          const newRow = (payload.new as DbRow | null);
          const oldRow = (payload.old as DbRow | null);
          let cache = readCache();
          if (payload.eventType === "DELETE" && oldRow) {
            cache = cache.filter((r) => r.id !== oldRow.id);
          } else if (newRow) {
            cache = mergeRecords(cache, [rowToRecord(newRow)]);
          }
          writeCache(cache);
        }
      )
      .subscribe();
    channelRef.current = ch;

    return () => {
      mounted = false;
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, []);

  // online/offline + queue flush
  useEffect(() => {
    const goOnline = async () => {
      setOnline(true);
      await flushQueue();
      setPendingCount(readQueue().length);
    };
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    // Try flush on mount
    flushQueue().then(() => setPendingCount(readQueue().length));
    const interval = window.setInterval(() => {
      if (navigator.onLine && readQueue().length > 0) {
        flushQueue().then(() => setPendingCount(readQueue().length));
      }
    }, 15000);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.clearInterval(interval);
    };
  }, []);

  const addVisitor = useCallback(
    async (data: Omit<VisitorRecord, "id" | "status" | "enteredAt" | "leftAt">) => {
      const localId = crypto.randomUUID();
      const now = new Date().toISOString();
      const activeGuard = getActiveGuard();
      const optimistic: VisitorRecord = {
        ...data,
        id: localId,
        enteredAt: now,
        leftAt: null,
        status: "inside",
        guardId: data.guardId ?? activeGuard?.id ?? null,
        guardName: data.guardName ?? activeGuard?.name ?? null,
        pending: true,
      };
      writeCache(mergeRecords(readCache(), [optimistic]));

      if (typeof navigator !== "undefined" && navigator.onLine) {
        try {
          const { data: row, error } = await supabase
            .from("visitors")
            .insert({
              full_name: optimistic.fullName,
              id_number: optimistic.idNumber || null,
              phone: optimistic.phone || null,
              visiting_type: optimistic.visitingType,
              person_name: optimistic.personName || null,
              class_role: optimistic.classRole || null,
              purpose: optimistic.purpose,
              delivered_item: optimistic.deliveredItem || null,
              entered_at: optimistic.enteredAt,
              status: "inside",
              guard_id: optimistic.guardId ?? null,
              guard_name: optimistic.guardName ?? null,
            })
            .select()
            .single();
          if (!error && row) {
            const serverRec = rowToRecord(row as DbRow);
            const cache = readCache().filter((c) => c.id !== localId);
            writeCache(mergeRecords(cache, [serverRec]));
            return serverRec;
          }
        } catch {
          // fall through to queue
        }
      }
      // Queue for later
      const q = readQueue();
      q.push({ type: "insert", record: optimistic });
      writeQueue(q);
      setPendingCount(q.length);
      return optimistic;
    },
    []
  );

  const markLeft = useCallback(async (id: string) => {
    const leftAt = new Date().toISOString();
    const cache = readCache().map((r) =>
      r.id === id ? { ...r, status: "left" as const, leftAt } : r
    );
    writeCache(cache);

    // If record is still pending insert, just update queue's record
    const queue = readQueue();
    const pendingInsertIdx = queue.findIndex(
      (op) => op.type === "insert" && op.record.id === id
    );
    if (pendingInsertIdx >= 0) {
      const op = queue[pendingInsertIdx];
      if (op.type === "insert") {
        op.record.status = "left";
        op.record.leftAt = leftAt;
        writeQueue(queue);
      }
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine) {
      try {
        const { error } = await supabase
          .from("visitors")
          .update({ status: "left", left_at: leftAt })
          .eq("id", id);
        if (!error) return;
      } catch {
        // queue
      }
    }
    queue.push({ type: "leave", id, leftAt });
    writeQueue(queue);
    setPendingCount(queue.length);
  }, []);

  return { records, hydrated, addVisitor, markLeft, online, pendingCount };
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
