import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendNotificationEmail } from "@/lib/email";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`forgot:${ip}`, 8, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many requests." }, { status: 429 });
    }

    const parsed = forgotPasswordSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: parsed.email } });

    if (user) {
      const rawToken = crypto.randomBytes(24).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expires = new Date(Date.now() + 30 * 60_000);

      await prisma.user.update({
        where: { id: user.id },
        data: { resetTokenHash: tokenHash, resetTokenExpiresAt: expires },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetLink = `${appUrl}/reset-password?token=${rawToken}`;

      await sendNotificationEmail({
        to: user.email,
        subject: "SchemeScout Password Reset Request",
        text: `Reset your SchemeScout password using this link (valid for 30 minutes):\n${resetLink}`,
      });
    }

    // Generic response prevents account enumeration
    return NextResponse.json({
      message:
        "If an account exists for that email, password reset instructions have been queued.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
