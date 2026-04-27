import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, UserPlus, Clock } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useVisitorRecords, formatTime, type VisitorRecord } from "@/lib/visitor-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Live Roster — Visit Byimana" },
      { name: "description", content: "Currently inside the school. Tap to check visitors out." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { records, hydrated, checkOut } = useVisitorRecords();
  const [query, setQuery] = useState("");
  const [leavingId, setLeavingId] = useState<string | null>(null);

  const inside = useMemo(
    () => records.filter((r) => r.status === "inside"),
    [records]
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inside;
    return inside.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.nationalId.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.personToVisit.toLowerCase().includes(q)
    );
  }, [inside, query]);

  const handleCheckOut = (id: string) => {
    setLeavingId(id);
    setTimeout(() => {
      checkOut(id);
      setLeavingId(null);
    }, 600);
  };

  return (
    <AppLayout>
      {/* Header */}
      <header className="px-4 pt-5 pb-3 bg-card border-b-2 border-border">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-primary">
            Visit Byimana
          </h1>
          <div className="text-right">
            <div className="font-mono text-3xl font-bold leading-none text-foreground">
              {inside.length}
            </div>
            <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Inside
            </div>
          </div>
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">
          Ecole Des Sciences Byimana · Live Roster
        </p>
      </header>

      {/* Search */}
      <div className="sticky top-[42px] z-30 bg-background px-4 py-3 border-b-2 border-border">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
            strokeWidth={2.5}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, ID, phone..."
            className="field-input pl-12"
          />
        </div>
      </div>

      {/* List */}
      <div className="px-4 py-4 space-y-3">
        {!hydrated ? null : filtered.length === 0 ? (
          <EmptyState hasInside={inside.length > 0} />
        ) : (
          filtered.map((r) => (
            <VisitorCard
              key={r.id}
              record={r}
              leaving={leavingId === r.id}
              onCheckOut={() => handleCheckOut(r.id)}
            />
          ))
        )}
      </div>
    </AppLayout>
  );
}

function VisitorCard({
  record,
  leaving,
  onCheckOut,
}: {
  record: VisitorRecord;
  leaving: boolean;
  onCheckOut: () => void;
}) {
  return (
    <div
      className={`bg-card border-2 border-border-strong overflow-hidden transition-all ${
        leaving ? "opacity-0 scale-95 max-h-0 my-0 py-0 border-0" : "max-h-[400px]"
      }`}
      style={{ borderRadius: 8, transitionDuration: leaving ? "200ms" : "0ms" }}
    >
      <div className="p-4 flex items-stretch gap-3">
        <div className="flex-1 min-w-0">
          <div className="text-lg font-extrabold leading-tight text-foreground truncate">
            {record.name}
          </div>
          <div className="font-mono text-sm font-semibold text-muted-foreground mt-1 truncate">
            ID {record.nationalId}
          </div>
          <div className="font-mono text-sm font-semibold text-muted-foreground truncate">
            {record.phone}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-primary text-xs font-bold uppercase tracking-wide rounded-full">
              {record.purpose}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-surface-alt text-foreground text-xs font-bold rounded-full">
              → {record.personToVisit}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 font-mono text-xs font-bold text-muted-foreground">
              <Clock className="h-3 w-3" strokeWidth={3} /> {formatTime(record.checkInAt)}
            </span>
          </div>
        </div>
        <button
          onClick={onCheckOut}
          disabled={leaving}
          className={`btn-tactile ${leaving ? "btn-tactile-success" : "btn-tactile-danger"} h-auto px-4 text-sm shrink-0`}
          style={{ borderRadius: 4 }}
        >
          {leaving ? "CHECKED OUT" : "CHECK OUT"}
        </button>
      </div>
    </div>
  );
}

function EmptyState({ hasInside }: { hasInside: boolean }) {
  return (
    <div className="bg-card border-2 border-dashed border-border p-8 text-center" style={{ borderRadius: 8 }}>
      <p className="text-lg font-bold text-foreground">
        {hasInside ? "No matches" : "No visitors inside"}
      </p>
      <p className="text-sm text-muted-foreground mt-1 mb-4">
        {hasInside ? "Try a different search." : "Tap below to log a new entry."}
      </p>
      {!hasInside && (
        <Link to="/new" className="btn-tactile inline-flex" style={{ borderRadius: 4 }}>
          <UserPlus className="h-5 w-5" strokeWidth={2.5} /> NEW VISITOR
        </Link>
      )}
    </div>
  );
}
