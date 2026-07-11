import { NextResponse } from "next/server";
import { z } from "zod";
import { buildChangeOrderEmail, sendChangeOrderEmail } from "@/lib/email/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  to: z.string().min(1),
  cc: z.string().optional(),
  bcc: z.string().optional(),
  subject: z.string().min(1),
  body: z.string().min(1),
  attachmentName: z.string().optional(),
  attachmentBase64: z.string().optional(),
  sendMode: z.enum(["send", "draft"]).optional(),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues.map((i) => i.message).join("; ") },
      { status: 400 }
    );
  }

  const req = parsed.data;
  // If client requested direct send (and SMTP is configured), attempt to send
  if (req.sendMode === "send") {
    const result = await sendChangeOrderEmail(req);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  // Otherwise build the draft links and return them
  const built = buildChangeOrderEmail(req);
  if (!built || (built as any).ok === false) {
    return NextResponse.json({ ok: false, error: (built as any).error || "Failed to build email" }, { status: 400 });
  }
  return NextResponse.json(built, { status: 200 });
}
