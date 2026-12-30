import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  try {
    const body = z.object({ preferredLanguage: z.enum(["en", "hi"]) }).parse(await request.json());
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ user: null, preferredLanguage: body.preferredLanguage });
    }

    await prisma.user.update({
      where: { id: user.userId },
      data: { preferredLanguage: body.preferredLanguage },
    });

    const updated = { ...user, preferredLanguage: body.preferredLanguage };
    await setSessionCookie(updated);

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
