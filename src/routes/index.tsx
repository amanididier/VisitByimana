import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import {
  useVisitorRecords,
  type VisitorType,
  type VisitorPurpose,
} from "@/lib/visitor-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Check In — Visit Byimana" },
      {
        name: "description",
        content:
          "Log a new visitor at Ecole des Sciences Byimana. Works fully offline.",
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
  const { addVisitor } = useVisitorRecords();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<{ fullName?: string; idNumber?: string }>({});

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required";
    if (!form.idNumber.trim()) next.idNumber = "ID number is required";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    addVisitor({
      fullName: form.fullName.trim(),
      idNumber: form.idNumber.trim(),
      phone: form.phone.trim(),
      visitingType: form.visitingType,
      personName: form.personName.trim(),
      classRole: form.classRole.trim(),
      purpose: form.purpose,
    });

    toast.success("✓ Visitor checked in", {
      position: "bottom-center",
      style: {
        background: "#1A6B4A",
        color: "#FFFFFF",
        border: "none",
      },
    });
    setForm(empty);
    setErrors({});
  };

  return (
    <AppLayout>
      <form onSubmit={onSubmit} className="px-4 py-5 space-y-4">
        <Field
          label="Full name"
          error={errors.fullName}
        >
          <input
            type="text"
            inputMode="text"
            autoComplete="off"
            placeholder="Visitor's full name"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="ID number" error={errors.idNumber}>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="National ID number"
            value={form.idNumber}
            onChange={(e) => update("idNumber", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="Phone number">
          <input
            type="tel"
            inputMode="tel"
            autoComplete="off"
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
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Name of person visiting">
          <input
            type="text"
            autoComplete="off"
            placeholder="Student or staff name"
            value={form.personName}
            onChange={(e) => update("personName", e.target.value)}
            className="field-input"
          />
        </Field>

        <Field label="Class / Role">
          <input
            type="text"
            autoComplete="off"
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
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>

        <button type="submit" className="btn-primary mt-2">
          Check in visitor
        </button>
      </form>
    </AppLayout>
  );
}

function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {error && (
        <p style={{ color: "#B91C1C", fontSize: 12, marginTop: 6 }}>{error}</p>
      )}
    </div>
  );
}
