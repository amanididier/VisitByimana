import { createServerFn } from "@tanstack/react-start";

export interface NotifyGuardInput {
  name: string;
  email: string;
  phone: string;
  registeredAt: string;
}

export const notifyNewGuard = createServerFn({ method: "POST" })
  .inputValidator((input: NotifyGuardInput) => {
    return {
      name: String(input?.name ?? "").slice(0, 200),
      email: String(input?.email ?? "").slice(0, 200),
      phone: String(input?.phone ?? "").slice(0, 50),
      registeredAt: String(input?.registeredAt ?? new Date().toISOString()),
    };
  })
  .handler(async ({ data }) => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    const TO = "ishimweamanid@gmail.com";

    const when = new Date(data.registeredAt).toLocaleString("en-GB", {
      timeZone: "Africa/Kigali",
      dateStyle: "full",
      timeStyle: "short",
    });

    const text = [
      "A new guard has registered for Visit Byimana.",
      "",
      `Name: ${data.name || "(not provided)"}`,
      `Email: ${data.email || "(not provided)"}`,
      `Phone: ${data.phone || "(not provided)"}`,
      `Registered At: ${when}`,
    ].join("\n");

    if (!LOVABLE_API_KEY || !RESEND_API_KEY) {
      console.warn("[notifyNewGuard] Email not sent — Resend connector not linked.");
      return { sent: false, reason: "resend_not_connected" as const };
    }

    try {
      const res = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": RESEND_API_KEY,
        },
        body: JSON.stringify({
          from: "Visit Byimana <onboarding@resend.dev>",
          to: [TO],
          subject: "New Guard Registration - Visit Byimana",
          text,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error("[notifyNewGuard] Resend error:", res.status, body);
        return { sent: false, reason: "send_failed" as const };
      }
      return { sent: true as const };
    } catch (err) {
      console.error("[notifyNewGuard] Exception:", err);
      return { sent: false, reason: "exception" as const };
    }
  });