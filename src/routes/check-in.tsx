import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import {
  useVisitorRecords,
  type VisitorType,
  type VisitorPurpose,
} from "@/lib/visitor-store";
import { useActiveGuard } from "@/lib/guard-store";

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
}

const empty: FormState = {
  fullName: "",
  idNumber: "",
  phone: "",
  visitingType: "Student",
  personName: "",
  classRole: "",
  purpose: "Parent visit",
};

function CheckInPage() {
  const { addVisitor, pendingCount } = useVisitorRecords();
  const { guard } = useActiveGuard();
  const [form, setForm] = useState<FormState>(empty);
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError("Full name is required");
      return;
    }
    setError(undefined);
    setSubmitting(true);
    await addVisitor({
      fullName: form.fullName.trim(),
      idNumber: form.idNumber.trim(),
      phone: form.phone.trim(),
      visitingType: form.visitingType,
      personName: form.personName.trim(),
      classRole: form.classRole.trim(),
      purpose: form.purpose,
    });
    setSubmitting(false);
    toast.success("✓ Visitor checked in");
    setForm(empty);
    navigate({ to: "/visitors" });
  };

  return (
    <AppLayout pendingCount={pendingCount}>
      <form onSubmit={onSubmit} className="px-4 py-5 space-y-4">
        <div
          className="rounded-xl px-3.5 py-2.5 text-[12.5px] flex items-center justify-between gap-2"
          style={{
            backgroundColor: guard ? "#F3F8F5" : "#FEF3C7",
            border: `1px solid ${guard ? "#D1E8DC" : "#FCD34D"}`,
            color: guard ? "#1A3A2A" : "#92400E",
          }}
        >
          <span className="truncate">
            {guard ? <>Logging as <b>{guard.name}</b></> : "Not signed in — visits won't be tagged with a guard."}
          </span>
          <Link to="/guards" className="font-medium underline shrink-0">
            {guard ? "Switch" : "Sign in"}
          </Link>
        </div>

        <Field label="Full name *">
          <input
            type="text"
            placeholder="Visitor's full name"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            className="field-input"
          />
          {error && (
            <p style={{ color: "#B91C1C", fontSize: 12, marginTop: 6 }}>{error}</p>
          )}
        </Field>

        <Field label="ID number (optional)">
          <input
            type="text"
            inputMode="numeric"
            placeholder="National ID — leave blank if none"
            value={form.idNumber}
            onChange={(e) => update("idNumber", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="Phone number">
          <input
            type="tel"
            inputMode="tel"
            placeholder="Phone number"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="Visiting">
          <select
            value={form.visitingType}
            onChange={(e) => update("visitingType", e.target.value as VisitorType)}
            className="field-input"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>

        <Field label="Name of person visiting">
          <input
            type="text"
            placeholder="Student or staff name"
            value={form.personName}
            onChange={(e) => update("personName", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="Class / Role">
          <input
            type="text"
            placeholder="e.g. S4A or Teacher"
            value={form.classRole}
            onChange={(e) => update("classRole", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="Purpose of visit">
          <select
            value={form.purpose}
            onChange={(e) => update("purpose", e.target.value as VisitorPurpose)}
            className="field-input"
          >
            {PURPOSES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </Field>

        <button type="submit" disabled={submitting} className="btn-primary mt-2">
          {submitting ? "Saving…" : "Check in visitor"}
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
