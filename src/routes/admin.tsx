import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Lock, Trash2, Download, Users, LogIn, LogOut } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useVisitorRecords, formatTime, formatDate, isToday } from "@/lib/visitor-store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Report — Visit Byimana" },
      { name: "description", content: "Daily visitor report and full log for school administrators." },
    ],
  }),
  component: AdminPage,
});

const ADMIN_PIN = "2024"; // Replace with real auth when Cloud is enabled

function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  if (!authed) {
    return (
      <AppLayout>
        <div className="px-4 pt-12 pb-8 max-w-md mx-auto">
          <div className="bg-card border-2 border-border-strong p-6" style={{ borderRadius: 8 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 bg-primary text-primary-foreground flex items-center justify-center" style={{ borderRadius: 4 }}>
                <Lock className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-foreground">Admin Access</h1>
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Authorized Staff Only</p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pin === ADMIN_PIN) {
                  setAuthed(true);
                  setError("");
                } else {
                  setError("Invalid PIN");
                  setPin("");
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="field-label" htmlFor="pin">Admin PIN</label>
                <input
                  id="pin"
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="field-input mono"
                  placeholder="••••"
                  autoFocus
                />
                {error && <p className="mt-2 text-sm font-bold text-destructive">{error}</p>}
                <p className="mt-2 text-xs text-muted-foreground">Demo PIN: <span className="font-mono font-bold">2024</span></p>
              </div>
              <button type="submit" className="btn-tactile w-full" style={{ borderRadius: 4 }}>
                UNLOCK
              </button>
            </form>
          </div>
        </div>
      </AppLayout>
    );
  }

  return <AdminDashboard onLock={() => setAuthed(false)} />;
}

function AdminDashboard({ onLock }: { onLock: () => void }) {
  const { records, clearAll } = useVisitorRecords();

  const todayRecords = useMemo(() => records.filter((r) => isToday(r.checkInAt)), [records]);
  const todayInside = todayRecords.filter((r) => r.status === "inside").length;
  const todayLeft = todayRecords.filter((r) => r.status === "left").length;

  const exportCSV = () => {
    const headers = ["Name", "National ID", "Phone", "Purpose", "Person to Visit", "Status", "Check-In", "Check-Out"];
    const rows = records.map((r) => [
      r.name,
      r.nationalId,
      r.phone,
      r.purpose,
      r.personToVisit,
      r.status,
      new Date(r.checkInAt).toISOString(),
      r.checkOutAt ? new Date(r.checkOutAt).toISOString() : "",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `visit-byimana-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <header className="px-4 pt-5 pb-4 bg-card border-b-2 border-border">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-primary">Admin Report</h1>
          <button
            onClick={onLock}
            className="text-xs font-bold uppercase tracking-wide text-muted-foreground border-b-2 border-border hover:text-foreground"
          >
            Lock
          </button>
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">
          {formatDate(Date.now())} · Daily Summary
        </p>
      </header>

      {/* Stats grid */}
      <div className="px-4 pt-4 grid grid-cols-3 gap-2">
        <StatTile icon={<Users strokeWidth={2.5} />} label="Today" value={todayRecords.length} accent="primary" />
        <StatTile icon={<LogIn strokeWidth={2.5} />} label="Inside" value={todayInside} accent="success" />
        <StatTile icon={<LogOut strokeWidth={2.5} />} label="Left" value={todayLeft} accent="muted" />
      </div>

      {/* Actions */}
      <div className="px-4 pt-4 grid grid-cols-2 gap-2">
        <button onClick={exportCSV} className="btn-tactile btn-tactile-ghost h-14" style={{ borderRadius: 4 }}>
          <Download className="h-5 w-5" strokeWidth={2.5} /> EXPORT CSV
        </button>
        <button
          onClick={() => {
            if (confirm("Clear all local records? This cannot be undone.")) clearAll();
          }}
          className="btn-tactile btn-tactile-ghost h-14"
          style={{ borderRadius: 4 }}
        >
          <Trash2 className="h-5 w-5" strokeWidth={2.5} /> CLEAR LOG
        </button>
      </div>

      {/* Full log */}
      <section className="px-4 py-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
          Full Log ({records.length})
        </h2>
        {records.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border p-6 text-center" style={{ borderRadius: 8 }}>
            <p className="text-sm font-bold text-muted-foreground">No records yet.</p>
          </div>
        ) : (
          <div className="bg-card border-2 border-border-strong overflow-hidden" style={{ borderRadius: 8 }}>
            {records.map((r, i) => (
              <div
                key={r.id}
                className={`p-3 flex items-center justify-between gap-3 ${i !== 0 ? "border-t-2 border-border" : ""}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-foreground truncate">{r.name}</div>
                  <div className="font-mono text-xs text-muted-foreground truncate">
                    {r.nationalId} · {r.phone}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {r.purpose} → {r.personToVisit}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`inline-block px-2 py-1 text-xs font-bold uppercase tracking-wide rounded-full border-2 ${
                      r.status === "inside"
                        ? "bg-secondary text-primary border-primary"
                        : "bg-surface-alt text-muted-foreground border-border"
                    }`}
                  >
                    {r.status}
                  </span>
                  <div className="font-mono text-xs text-muted-foreground mt-1">
                    {formatTime(r.checkInAt)}
                    {r.checkOutAt && ` → ${formatTime(r.checkOutAt)}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  );
}

function StatTile({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: "primary" | "success" | "muted";
}) {
  const accentClass =
    accent === "primary"
      ? "bg-primary text-primary-foreground border-border-strong"
      : accent === "success"
        ? "bg-success text-success-foreground border-border-strong"
        : "bg-card text-foreground border-border-strong";
  return (
    <div className={`p-3 border-2 ${accentClass}`} style={{ borderRadius: 8 }}>
      <div className="h-5 w-5 mb-1">{icon}</div>
      <div className="font-mono text-2xl font-extrabold leading-none">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-wider mt-1 opacity-90">{label}</div>
    </div>
  );
}
