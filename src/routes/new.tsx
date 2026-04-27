import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ArrowLeft } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useVisitorRecords, type VisitorPurpose } from "@/lib/visitor-store";

export const Route = createFileRoute("/new")({
  head: () => ({
    meta: [
      { title: "New Visitor Entry — Visit Byimana" },
      { name: "description", content: "Log a new visitor at the school gate." },
    ],
  }),
  component: NewVisitorPage,
});

const PURPOSES: VisitorPurpose[] = [
  "Parent Pickup",
  "Meeting",
  "Delivery",
  "Maintenance",
  "Official",
  "Other",
];

function NewVisitorPage() {
  const navigate = useNavigate();
  const { addVisitor } = useVisitorRecords();
  const [name, setName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState<VisitorPurpose>("Parent Pickup");
  const [personToVisit, setPersonToVisit] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const valid = name.trim().length > 1 && nationalId.trim().length >= 4 && phone.trim().length >= 7 && personToVisit.trim().length > 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || submitted) return;
    addVisitor({
      name: name.trim(),
      nationalId: nationalId.trim(),
      phone: phone.trim(),
      purpose,
      personToVisit: personToVisit.trim(),
    });
    setSubmitted(true);
    setTimeout(() => navigate({ to: "/" }), 600);
  };

  return (
    <AppLayout>
      <header className="px-4 pt-5 pb-4 bg-card border-b-2 border-border flex items-center gap-3">
        <button
          onClick={() => navigate({ to: "/" })}
          className="h-12 w-12 flex items-center justify-center bg-surface-alt border-2 border-border-strong"
          style={{ borderRadius: 4 }}
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={3} />
        </button>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground leading-tight">
            New Visitor Entry
          </h1>
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Fill all fields · Tap submit
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="px-4 py-5 space-y-5">
        <div>
          <label className="field-label" htmlFor="name">Visitor Name</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field-input"
            placeholder="Full name"
            autoComplete="off"
          />
        </div>

        <div>
          <label className="field-label" htmlFor="id">National ID Number</label>
          <input
            id="id"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value.replace(/\s+/g, ""))}
            className="field-input mono"
            placeholder="1 1990 8 0123456 7 89"
            inputMode="numeric"
            autoComplete="off"
          />
        </div>

        <div>
          <label className="field-label" htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="field-input mono"
            placeholder="+250 7XX XXX XXX"
            inputMode="tel"
            autoComplete="off"
          />
        </div>

        <div>
          <span className="field-label">Purpose Of Visit</span>
          <div className="grid grid-cols-2 gap-2">
            {PURPOSES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPurpose(p)}
                className={`h-14 px-3 text-sm font-bold uppercase tracking-wide border-2 ${
                  purpose === p
                    ? "bg-primary text-primary-foreground border-border-strong"
                    : "bg-card text-foreground border-border"
                }`}
                style={{ borderRadius: 4 }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="visit">Person To Visit</label>
          <input
            id="visit"
            value={personToVisit}
            onChange={(e) => setPersonToVisit(e.target.value)}
            className="field-input"
            placeholder="Student or staff name"
            autoComplete="off"
          />
        </div>

        <button
          type="submit"
          disabled={!valid || submitted}
          className={`btn-tactile w-full h-16 text-lg ${submitted ? "btn-tactile-success" : ""} ${!valid && !submitted ? "opacity-50" : ""}`}
          style={{ borderRadius: 4 }}
        >
          {submitted ? (
            <>
              <Check className="h-6 w-6" strokeWidth={3} /> ENTRY LOGGED
            </>
          ) : (
            "STAMP ENTRY"
          )}
        </button>
      </form>
    </AppLayout>
  );
}
