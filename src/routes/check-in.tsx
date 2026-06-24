import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import {
  useVisitorRecords,
  type VisitorType,
  type VisitorPurpose,
} from "@/lib/visitor-store";
import { useActiveGuard } from "@/lib/guard-store";
import { useI18n, tType, tPurpose } from "@/lib/i18n";

function formatRwPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  const prefix = digits.slice(0, 3);
  if (["078", "072", "073", "079"].includes(prefix)) {
    return digits.slice(0, 10);
  }
  return digits;
}

export const Route = createFileRoute("/check-in")({
  head: () => ({
    meta: [
      { title: "Check In — Visit Byimana" },
      {
        name: "description",
        content:
          "Log a new visitor at Ecole des Sciences Byimana. Works online and offline.",
      },
    ],
  }),
  component: CheckInPage,
});

const PURPOSES: VisitorPurpose[] = [
  "Parent visit",
  "Delivery",
  "Official business",
  "Maintenance",
  "Other",
];

const TYPES: VisitorType[] = ["Student", "Staff", "Other"];

interface FormState {
  fullName: string;
  idNumber: string;
  phone: string;
  visitingType: VisitorType;
  personName: string;
  classRole: string;
  purpose: VisitorPurpose;
  deliveredItem: string;
}

const empty: FormState = {
  fullName: "",
  idNumber: "",
  phone: "",
  visitingType: "Student",
  personName: "",
  classRole: "",
  purpose: "Parent visit",
  deliveredItem: "",
};

function CheckInPage() {
  const { addVisitor, pendingCount } = useVisitorRecords();
  const { guard } = useActiveGuard();
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(empty);
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ name: string; online: boolean } | null>(null);

  useEffect(() => {
    if (!confirmation) return;
    const id = window.setTimeout(() => setConfirmation(null), 3500);
    return () => window.clearTimeout(id);
  }, [confirmation]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError(t("fullNameRequired"));
      return;
    }
    if (form.purpose === "Delivery" && !form.deliveredItem.trim()) {
      setError(t("deliveredItemRequired"));
      return;
    }
    setError(undefined);
    setSubmitting(true);
    const wasOnline = typeof navigator !== "undefined" ? navigator.onLine : true;
    const savedName = form.fullName.trim();
    await addVisitor({
      fullName: savedName,
      idNumber: form.idNumber.trim(),
      phone: form.phone.trim(),
      visitingType: form.visitingType,
      personName: form.personName.trim(),
      classRole: form.classRole.trim(),
      purpose: form.purpose,
      deliveredItem:
        form.purpose === "Delivery" ? form.deliveredItem.trim() : "",
    });
    setSubmitting(false);
    toast.success(wasOnline ? t("visitorSavedOnline") : t("visitorSavedOffline"));
    setForm(empty);
    setConfirmation({ name: savedName, online: wasOnline });
  };

  return (
    <AppLayout pendingCount={pendingCount}>
      <form onSubmit={onSubmit} className="px-4 py-5 space-y-4">
        {confirmation && (
          <div
            className="rounded-xl px-3.5 py-3 text-[13px] flex items-start gap-2.5"
            style={{
              backgroundColor: "#ECFDF5",
              border: "1px solid #A7F3D0",
              color: "#065F46",
            }}
          >
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="font-semibold truncate">{confirmation.name}</div>
              <div className="text-[12px] opacity-90">
                {confirmation.online ? t("visitorSavedOnline") : t("visitorSavedOffline")}
              </div>
            </div>
            <Link to="/visitors" className="text-[12px] font-medium underline shrink-0 self-center">
              {t("navVisitors")}
            </Link>
          </div>
        )}

        <div
          className="rounded-xl px-3.5 py-2.5 text-[12.5px] flex items-center justify-between gap-2"
          style={{
            backgroundColor: guard ? "#F3F8F5" : "#FEF3C7",
            border: `1px solid ${guard ? "#D1E8DC" : "#FCD34D"}`,
            color: guard ? "#1A3A2A" : "#92400E",
          }}
        >
          <span className="truncate">
            {guard ? <>{t("loggingAs")} <b>{guard.name}</b></> : t("notSignedIn")}
          </span>
          <Link to="/guards" className="font-medium underline shrink-0">
            {guard ? t("switch") : t("signIn")}
          </Link>
        </div>

        <Field label={t("fullName")}>
          <input
            type="text"
            placeholder={t("fullNamePh")}
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            className="field-input"
          />
          {error && <p style={{ color: "#B91C1C", fontSize: 12, marginTop: 6 }}>{error}</p>}
        </Field>

        <Field label={t("idNumberLabel")}>
          <input
            type="text"
            inputMode="numeric"
            placeholder={t("idNumberPh")}
            value={form.idNumber}
            onChange={(e) => update("idNumber", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label={t("phoneLabel")}>
          <input
            type="tel"
            inputMode="tel"
            placeholder={t("phonePh")}
            value={form.phone}
            onChange={(e) => update("phone", formatRwPhone(e.target.value))}
            maxLength={10}
            className="field-input"
          />
        </Field>

        <Field label={t("visiting")}>
          <select
            value={form.visitingType}
            onChange={(e) => update("visitingType", e.target.value as VisitorType)}
            className="field-input"
          >
            {TYPES.map((tp) => (
              <option key={tp} value={tp}>{tType(t, tp)}</option>
            ))}
          </select>
        </Field>

        <Field label={t("personName")}>
          <input
            type="text"
            placeholder={t("personNamePh")}
            value={form.personName}
            onChange={(e) => update("personName", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label={t("classRole")}>
          <input
            type="text"
            placeholder={t("classRolePh")}
            value={form.classRole}
            onChange={(e) => update("classRole", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label={t("purpose")}>
          <select
            value={form.purpose}
            onChange={(e) => update("purpose", e.target.value as VisitorPurpose)}
            className="field-input"
          >
            {PURPOSES.map((p) => (
              <option key={p} value={p}>{tPurpose(t, p)}</option>
            ))}
          </select>
        </Field>

        {form.purpose === "Delivery" && (
          <Field label={t("deliveredItemLabel")}>
            <input
              type="text"
              placeholder={t("deliveredItemPh")}
              value={form.deliveredItem}
              onChange={(e) => update("deliveredItem", e.target.value)}
              className="field-input"
            />
          </Field>
        )}

        <button type="submit" disabled={submitting} className="btn-primary mt-2">
          {submitting ? t("saving") : t("saveAndCheckIn")}
        </button>
      </form>
    </AppLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
    </div>
  );
}
