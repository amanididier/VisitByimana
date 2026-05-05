import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ClipboardList, Users, ShieldCheck, Wifi, BarChart3, Shield, ChevronRight } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useVisitorRecords, isToday } from "@/lib/visitor-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Visit Byimana — School Gate Logbook" },
      {
        name: "description",
        content:
          "Digital visitor logbook for Ecole des Sciences Byimana. Fast check-in that works online and offline on phone or PC.",
      },
      { property: "og:title", content: "Visit Byimana — School Gate Logbook" },
      {
        property: "og:description",
        content: "Digital visitor logbook for Ecole des Sciences Byimana.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { records, pendingCount } = useVisitorRecords();
  const insideCount = useMemo(
    () => records.filter((r) => r.status === "inside").length,
    [records]
  );
  const todayCount = useMemo(
    () => records.filter((r) => isToday(r.enteredAt)).length,
    [records]
  );

  return (
    <AppLayout pendingCount={pendingCount}>
      <section className="px-4 pt-6 pb-2">
        <h1 className="text-[26px] leading-tight font-semibold text-foreground text-balance">
          Welcome to the gate, guardian.
        </h1>
        <p className="mt-2 text-[14px] text-muted-foreground">
          Ecole des Sciences Byimana — quick visitor check-in that works online
          and offline.
        </p>
      </section>

      <section className="px-4 mt-4 grid grid-cols-2 gap-3">
        <Stat label="Currently inside" value={insideCount} />
        <Stat label="Today" value={todayCount} />
      </section>

      <section className="px-4 mt-5 grid gap-3">
        <Link to="/check-in" className="btn-primary active:opacity-80">
          <ClipboardList size={18} className="mr-2" />
          Check in a visitor
        </Link>
        <ActionLink to="/visitors" icon={<Users size={18} />} label="View visitors log" hint={`${insideCount} inside now`} />
        <ActionLink to="/report" icon={<BarChart3 size={18} />} label="Monthly report" hint="Daily breakdown & CSV" />
        <ActionLink to="/guards" icon={<Shield size={18} />} label="Manage guards" hint="Add or switch guard" />
      </section>

      <section className="px-4 mt-7">
        <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          How it works
        </h2>
        <div className="space-y-3">
          <Tip
            icon={<Wifi size={16} />}
            title="Online & offline"
            body="Check-ins save instantly. If the network drops, they're stored locally and sync when you're back online."
          />
          <Tip
            icon={<ShieldCheck size={16} />}
            title="Shared across devices"
            body="The visitor log is shared in real time between every guard's phone and the office PC."
          />
        </div>
      </section>
    </AppLayout>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card border border-[var(--color-border)] rounded-xl py-4 flex flex-col items-center">
      <div
        className="text-[28px] font-semibold text-foreground leading-none"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {value}
      </div>
      <div className="mt-1.5 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
        {label}
      </div>
    </div>
  );
}

function Tip({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-3 bg-card border border-[var(--color-border)] rounded-xl p-3.5">
      <div className="shrink-0 w-9 h-9 rounded-lg bg-[var(--color-surface-alt)] text-primary flex items-center justify-center">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground leading-snug">
          {body}
        </p>
      </div>
    </div>
  );
}

function ActionLink({
  to,
  icon,
  label,
  hint,
}: {
  to: "/visitors" | "/report" | "/guards";
  icon: React.ReactNode;
  label: string;
  hint: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 w-full h-[56px] rounded-xl bg-card border border-[var(--color-border)] text-foreground px-4 active:bg-[var(--color-surface-alt)] transition-colors"
    >
      <span className="w-9 h-9 rounded-lg bg-[var(--color-surface-alt)] text-primary flex items-center justify-center shrink-0">
        {icon}
      </span>
      <span className="flex-1 min-w-0 text-left">
        <span className="block text-[14.5px] font-medium leading-tight">{label}</span>
        <span className="block text-[11.5px] text-muted-foreground mt-0.5">{hint}</span>
      </span>
      <ChevronRight size={18} className="text-muted-foreground shrink-0" />
    </Link>
  );
}
