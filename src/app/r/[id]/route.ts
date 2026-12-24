import { NextRequest, NextResponse } from "next/server";
import prisma from "@/utils/prisma";
import { env } from "@/env";
import { buildClickData } from "@/utils/clicks";

// Never cached: every visit has to reach this handler to be counted
export const dynamic = "force-dynamic";

async function redirectToLink(request: NextRequest, alias: string, record: boolean) {
  const link = await prisma.link.findUnique({ where: { alias } });

  if (!link) {
    return NextResponse.redirect(new URL("/404", request.url), { status: 307 });
  }

  if (record) {
    try {
      await prisma.linkClick.create({ data: buildClickData(request, link.id, env.AUTH_SECRET) });
    } catch (error) {
      // A failed log must never stop the visitor reaching the link
      console.error("Failed to record link click", error);
    }
  }

  return NextResponse.redirect(link.url, { status: 307, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  return redirectToLink(request, params.id, true);
}

// Link checkers and prefetchers send HEAD; those requests shouldn't count as clicks
export async function HEAD(request: NextRequest, { params }: { params: { id: string } }) {
  return redirectToLink(request, params.id, false);
}
