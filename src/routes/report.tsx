import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useVisitorRecords, type VisitorRecord } from "@/lib/visitor-store";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Monthly Report — Visit Byimana" },
      { name: "description", content: "Monthly visitor report grouped by day and by guard." },
    ],
  }),
  component: ReportPage,
});

function ymKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function monthLabel(d: Date) {
  return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}
function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function downloadCSV(rows: VisitorRecord[], filename: string) {
  const header = [
    "Date", "Time in", "Time out", "Visitor", "ID", "Phone",
    "Visiting", "Person", "Class/Role", "Purpose", "Delivered Item", "Status", "Guard",
  ];
  const escape = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const lines = [header.join(",")];
  for (const r of rows) {
    const d = new Date(r.enteredAt);
    lines.push([
      d.toLocaleDateString(),
      d.toLocaleTimeString(),
      r.leftAt ? new Date(r.leftAt).toLocaleTimeString() : "",
      r.fullName, r.idNumber, r.phone, r.visitingType,
      r.personName, r.classRole, r.purpose, r.deliveredItem ?? "", r.status,
      r.guardName ?? "",
    ].map(escape).join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function ReportPage() {
  const { records, pendingCount } = useVisitorRecords();
  const [cursor, setCursor] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });

  const monthRecords = useMemo(() => {
    const k = ymKey(cursor);
    return records.filter((r) => ymKey(new Date(r.enteredAt)) === k);
  }, [records, cursor]);

  const total = monthRecords.length;
  const stillInside = monthRecords.filter((r) => r.status === "inside").length;
  const uniqueDays = new Set(monthRecords.map((r) => dayKey(r.enteredAt))).size;

  // group by day
  const byDay = useMemo(() => {
    const m = new Map<string, VisitorRecord[]>();
    for (const r of monthRecords) {
      const k = dayKey(r.enteredAt);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(r);
    }
    return Array.from(m.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [monthRecords]);

  // group by guard
  const byGuard = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of monthRecords) {
      const g = r.guardName?.trim() || "Unknown";
      m.set(g, (m.get(g) ?? 0) + 1);
    }
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [monthRecords]);

  const prevMonth = () =>
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1));
  const nextMonth = () =>
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1));
  const isFuture =
    cursor.getFullYear() > new Date().getFullYear() ||
    (cursor.getFullYear() === new Date().getFullYear() &&
      cursor.getMonth() >= new Date().getMonth());

  return (
    <AppLayout pendingCount={pendingCount}>
      <div className="px-4 py-5 space-y-4">
        {/* Month switcher */}
        <div className="flex items-center justify-between bg-card border border-[var(--color-border)] rounded-xl p-2">
          <button onClick={prevMonth} className="h-10 w-10 flex items-center justify-center rounded-lg hover:bg-muted">
            <ChevronLeft size={18} />
          </button>
          <div className="text-[15px] font-semibold text-foreground">
            {monthLabel(cursor)}
          </div>
          <button
            onClick={nextMonth}
            disabled={isFuture}
            className="h-10 w-10 flex items-center justify-center rounded-lg hover:bg-muted disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Visits" value={total} />
          <Stat label="Days active" value={uniqueDays} />
          <Stat label="Still inside" value={stillInside} />
        </div>

        {/* Export */}
        <button
          onClick={() => downloadCSV(monthRecords, `visitors-${ymKey(cursor)}.csv`)}
          disabled={total === 0}
          className="w-full inline-flex items-center justify-center h-11 rounded-xl bg-card border border-[var(--color-border)] text-[14px] font-medium text-foreground disabled:opacity-50"
        >
          <Download size={16} className="mr-2" /> Export {monthLabel(cursor)} as CSV
        </button>

        {/* By guard */}
        <section>
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            By guard
          </h2>
          <div className="bg-card border border-[var(--color-border)] rounded-xl overflow-hidden">
            {byGuard.length === 0 ? (
              <p className="text-[13px] text-muted-foreground p-4">No data this month.</p>
            ) : (
              byGuard.map(([guard, count], i) => (
                <div
                  key={guard}
                  className={`flex items-center justify-between px-4 py-3 ${i > 0 ? "border-t border-[var(--color-border)]" : ""}`}
                >
                  <span className="text-[14px] text-foreground">{guard}</span>
                  <span className="text-[14px] font-semibold text-primary tabular-nums">{count}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* By day */}
        <section>
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Day-by-day
          </h2>
          <div className="space-y-2">
            {byDay.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No visitors this month.</p>
            ) : (
              byDay.map(([k, items]) => (
                <details
                  key={k}
                  className="bg-card border border-[var(--color-border)] rounded-xl overflow-hidden"
                >
                  <summary className="flex items-center justify-between px-4 py-3 cursor-pointer list-none">
                    <span className="text-[14px] font-medium text-foreground">
                      {dayLabel(items[0].enteredAt)}
                    </span>
                    <span className="text-[13px] text-muted-foreground">
                      {items.length} visit{items.length === 1 ? "" : "s"}
                    </span>
                  </summary>
                  <div className="border-t border-[var(--color-border)]">
                    {items.map((r) => (
                      <div key={r.id} className="px-4 py-2.5 border-b border-[var(--color-border)] last:border-b-0">
                        <div className="flex items-center justify-between">
                          <span className="text-[13.5px] text-foreground truncate">{r.fullName}</span>
                          <span className="text-[11px] text-muted-foreground">
                            {new Date(r.enteredAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-muted-foreground mt-0.5">
                          {r.purpose}{r.guardName ? ` · by ${r.guardName}` : ""}
                        </div>
                        {r.purpose === "Delivery" && r.deliveredItem && (
                          <div className="text-[11.5px] mt-0.5" style={{ color: "#1A3A2A" }}>
                            📦 {r.deliveredItem}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              ))
            )}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card border border-[var(--color-border)] rounded-xl py-3 flex flex-col items-center">
      <div className="text-[22px] font-semibold text-foreground tabular-nums leading-none">{value}</div>
      <div className="mt-1 text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium text-center px-1">{label}</div>
    </div>
  );
}
