import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import {
  useVisitorRecords,
  formatTime,
  isToday,
  type VisitorRecord,
} from "@/lib/visitor-store";
import { useI18n, tPurpose } from "@/lib/i18n";

export const Route = createFileRoute("/visitors")({
  head: () => ({
    meta: [
      { title: "Visitors — Visit Byimana" },
      {
        name: "description",
        content:
          "Today's visitor log for the Ecole des Sciences Byimana school gate.",
      },
    ],
  }),
  component: VisitorsPage,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function VisitorsPage() {
  const { records, hydrated, markLeft, pendingCount } = useVisitorRecords();
  const { t } = useI18n();

  const insideCount = useMemo(
    () => records.filter((r) => r.status === "inside").length,
    [records]
  );
  const todayCount = useMemo(
    () => records.filter((r) => isToday(r.enteredAt)).length,
    [records]
  );

  // Sort newest first
  const sorted = useMemo(
    () =>
      [...records].sort(
        (a, b) =>
          new Date(b.enteredAt).getTime() - new Date(a.enteredAt).getTime()
      ),
    [records]
  );

  return (
    <AppLayout pendingCount={pendingCount}>
      <div className="px-4 py-4">
        {/* Stat pills */}
        <div className="grid grid-cols-2 gap-3">
          <StatPill label={t("inside")} value={insideCount} />
          <StatPill label={t("today")} value={todayCount} />
        </div>

        {/* List */}
        <div className="mt-5 space-y-3">
          {!hydrated ? null : sorted.length === 0 ? (
            <p
              className="text-center py-12"
              style={{ color: "#6B7280", fontSize: 14 }}
            >
              {t("noVisitorsToday")}
            </p>
          ) : (
            sorted.map((r) => (
              <VisitorCard key={r.id} record={r} onLeave={() => markLeft(r.id)} />
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-4"
      style={{
        backgroundColor: "#F3F8F5",
        border: "1px solid #D1E8DC",
        borderRadius: 12,
      }}
    >
      <div
        style={{
          fontSize: 26,
          fontWeight: 500,
          color: "#1A3A2A",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "#6B7280",
          marginTop: 6,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function VisitorCard({
  record,
  onLeave,
}: {
  record: VisitorRecord;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const isInside = record.status === "inside";
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5EDE9",
        borderRadius: 12,
        padding: 14,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div
            className="truncate"
            style={{ fontSize: 14, fontWeight: 500, color: "#1A3A2A" }}
          >
            {record.fullName}
          </div>
          <div
            className="truncate mt-1"
            style={{ fontSize: 11, color: "#6B7280" }}
          >
            {formatTime(record.enteredAt)} · {formatDate(record.enteredAt)} · {tPurpose(t, record.purpose)}
            {record.guardName ? ` · ${t("by")} ${record.guardName}` : ""}
          </div>
          {record.purpose === "Delivery" && record.deliveredItem && (
            <div
              className="truncate mt-1"
              style={{ fontSize: 12, color: "#1A3A2A", fontWeight: 500 }}
            >
              📦 {t("delivered")}: {record.deliveredItem}
            </div>
          )}
        </div>
        <Badge inside={isInside} />
      </div>

      {isInside ? (
        <button onClick={onLeave} className="btn-leave mt-3">
          {t("markAsLeft")}
        </button>
      ) : (
        record.leftAt && (
          <p style={{ fontSize: 11, color: "#6B7280", marginTop: 10 }}>
            {t("leftAt")} {formatTime(record.leftAt)} · {formatDate(record.leftAt)}
          </p>
        )
      )}
    </div>
  );
}

function Badge({ inside }: { inside: boolean }) {
  const { t } = useI18n();
  if (inside) {
    return (
      <span
        style={{
          backgroundColor: "#D1FAE5",
          color: "#065F46",
          fontSize: 11,
          fontWeight: 500,
          padding: "3px 10px",
          borderRadius: 999,
          whiteSpace: "nowrap",
        }}
      >
        {t("inside")}
      </span>
    );
  }
  return (
    <span
      style={{
        backgroundColor: "#FEE2E2",
        color: "#991B1B",
        fontSize: 11,
        fontWeight: 500,
        padding: "3px 10px",
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {t("left")}
    </span>
  );
}
