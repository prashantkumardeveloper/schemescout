import { prisma } from "./db";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Email notification service.
 * Supports Resend HTTP API when RESEND_API_KEY is configured,
 * otherwise logs safely into EmailOutbox (DB) and console without failing.
 */
export async function sendNotificationEmail(msg: EmailMessage): Promise<{
  status: "SENT" | "LOGGED";
  provider: string;
}> {
  const provider = process.env.EMAIL_PROVIDER || "console";
  const from = process.env.EMAIL_FROM || "SchemeScout <noreply@schemescout.example>";

  if (provider === "resend" && process.env.RESEND_API_KEY) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [msg.to],
          subject: msg.subject,
          text: msg.text,
          html: msg.html,
        }),
      });
      if (response.ok) {
        await prisma.emailOutbox.create({
          data: {
            toEmail: msg.to,
            subject: msg.subject,
            bodyPreview: msg.text.slice(0, 500),
            status: "SENT",
            provider: "resend",
          },
        });
        return { status: "SENT", provider: "resend" };
      }
    } catch (err) {
      console.warn("[Email] Resend delivery failed, falling back to outbox log:", err instanceof Error ? err.message : "error");
    }
  }

  await prisma.emailOutbox.create({
    data: {
      toEmail: msg.to,
      subject: msg.subject,
      bodyPreview: msg.text.slice(0, 500),
      status: "LOGGED",
      provider: "console",
    },
  });
  return { status: "LOGGED", provider: "console" };
}
