import { timingSafeEqual } from "crypto";
import prisma from "@/utils/prisma";

export const dynamic = "force-dynamic";

// Constant-time comparison, so the secret can't be guessed from response times
function isAuthorised(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false;

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);

  return expected.length === received.length && timingSafeEqual(expected, received);
}

// Vercel Schedules calls this daily with the CRON_SECRET bearer token
export async function GET(request: Request) {
  if (!isAuthorised(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Click records are kept for 12 months
  const cutoff = new Date();
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);

  const { count } = await prisma.linkClick.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });

  return Response.json({ success: true, deleted: count });
}
