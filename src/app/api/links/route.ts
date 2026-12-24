import { auth } from "@/app/auth";

import prisma from "@/utils/prisma";

// Dynamic route - user-specific data changes per request
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const session = await auth();

    if (!session) {
        return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const num_per_page = 10;
    const page = parseInt((request as any).nextUrl.searchParams.get('page') || '1');

    const skip = (page > 0 ? page - 1 : 0) * num_per_page;
    const take = num_per_page;

    const links = await prisma.link.findMany({
        where: {
            userId: session?.user?.id as string,
        },
        orderBy: {
            createdAt: 'asc',
        },
        skip: skip,
        take: take,
    });

    const totalCount = await prisma.link.count({
        where: {
            userId: session?.user?.id as string,
        }
    });

    // One query for the whole page; bot visits are left out of the count
    const clicks = await prisma.linkClick.groupBy({
        by: ['linkId'],
        where: {
            linkId: { in: links.map((link) => link.id) },
            isBot: false,
        },
        _count: { _all: true },
    });

    const clicksByLink = new Map(clicks.map((row) => [row.linkId, row._count._all]));

    const numPages = Math.ceil(totalCount / num_per_page);

    return Response.json({
        success: true,
        links: links.map((link) => ({ ...link, clickCount: clicksByLink.get(link.id) ?? 0 })),
        pages: numPages,
        total: totalCount,
        count: totalCount
    });
}