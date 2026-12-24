import React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/app/auth";
import prisma from "@/utils/prisma";
import Button from "@/components/Button/primary";

// Stats are per user and change with every visit
export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;
const regionNames = new Intl.DisplayNames(["en-GB"], { type: "region" });

interface Row {
    label: string;
    count: number;
}

function countryName(code: string | null): string {
    if (!code) return "Unknown";

    try {
        return regionNames.of(code) ?? code;
    } catch {
        return code;
    }
}

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
    return (
        <div className="bg-white border border-gray-200 drop-shadow rounded-lg p-4">
            <p className="text-sm text-slate-600">{label}</p>
            <p className="text-2xl font-semibold text-slate-700">{value}</p>
            {note && <p className="text-xs text-slate-500 mt-1">{note}</p>}
        </div>
    );
}

function Breakdown({ title, rows }: { title: string; rows: Row[] }) {
    return (
        <div className="bg-white border border-gray-200 drop-shadow rounded-lg p-4">
            <h3 className="font-semibold text-slate-700 mb-3">{title}</h3>
            {rows.length === 0 ? (
                <p className="text-sm text-slate-500">No visits in the last 30 days</p>
            ) : (
                <ul className="space-y-2">
                    {rows.map((row, index) => (
                        <li key={index} className="flex justify-between gap-4 text-sm text-slate-600 border-b last:border-0 pb-2">
                            <span className="break-all">{row.label}</span>
                            <span className="font-semibold text-slate-700">{row.count}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default async function StatsPage({ params }: { params: { id: string } }) {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    const link = await prisma.link.findFirst({
        where: { id: params.id, userId: session.user.id },
    });

    if (!link) {
        notFound();
    }

    const now = new Date();
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY);

    const humans = { linkId: link.id, isBot: false };
    const lastThirtyDays = { ...humans, createdAt: { gte: thirtyDaysAgo } };
    const [total, lastThirty, visitorsToday, bots, referrers, countries, devices, browsers, systems, latest] = await Promise.all([
        prisma.linkClick.count({ where: humans }),
        prisma.linkClick.count({ where: lastThirtyDays }),
        prisma.linkClick.findMany({
            where: { ...humans, createdAt: { gte: startOfToday }, visitorHash: { not: null } },
            distinct: ["visitorHash"],
            select: { visitorHash: true },
        }),
        prisma.linkClick.count({ where: { linkId: link.id, isBot: true } }),
        prisma.linkClick.groupBy({ by: ["referrerHost"], where: lastThirtyDays, _count: { _all: true }, orderBy: { _count: { referrerHost: "desc" } }, take: 5 }),
        prisma.linkClick.groupBy({ by: ["country"], where: lastThirtyDays, _count: { _all: true }, orderBy: { _count: { country: "desc" } }, take: 5 }),
        prisma.linkClick.groupBy({ by: ["device"], where: lastThirtyDays, _count: { _all: true }, orderBy: { _count: { device: "desc" } }, take: 5 }),
        prisma.linkClick.groupBy({ by: ["browser"], where: lastThirtyDays, _count: { _all: true }, orderBy: { _count: { browser: "desc" } }, take: 5 }),
        prisma.linkClick.groupBy({ by: ["os"], where: lastThirtyDays, _count: { _all: true }, orderBy: { _count: { os: "desc" } }, take: 5 }),
        prisma.linkClick.findMany({
            where: humans,
            orderBy: { createdAt: "desc" },
            take: 20,
            select: { id: true, createdAt: true, referrerHost: true, country: true, city: true, device: true, browser: true, os: true },
        }),
    ]);

    return (
        <main>
            <div className="container px-8 md:px-0 md:mx-auto space-y-2 py-10">
                <div className="flex flex-col space-y-2 mb-8">
                    <h2 className="text-2xl font-bold text-slate-700">{link.title}</h2>
                    <p className="text-slate-600">
                        Short link: <code className="bg-gray-100 px-1 rounded">/r/{link.alias}</code>
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <Stat label="Total clicks" value={total} note="Excludes bots" />
                    <Stat label="Last 30 days" value={lastThirty} />
                    <Stat label="Unique visitors today" value={visitorsToday.length} note="Resets at midnight UTC" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <Breakdown
                        title="Top referrers"
                        rows={referrers.map((row) => ({ label: row.referrerHost ?? "Direct / unknown", count: row._count._all }))}
                    />
                    <Breakdown
                        title="Countries"
                        rows={countries.map((row) => ({ label: countryName(row.country), count: row._count._all }))}
                    />
                    <Breakdown
                        title="Devices"
                        rows={devices.map((row) => ({ label: row.device ?? "Unknown", count: row._count._all }))}
                    />
                    <Breakdown
                        title="Browsers"
                        rows={browsers.map((row) => ({ label: row.browser ?? "Unknown", count: row._count._all }))}
                    />
                    <Breakdown
                        title="Operating systems"
                        rows={systems.map((row) => ({ label: row.os ?? "Unknown", count: row._count._all }))}
                    />
                </div>

                <div className="bg-white border border-gray-200 drop-shadow rounded-lg p-4 mb-8">
                    <h3 className="font-semibold text-slate-700 mb-3">Recent clicks</h3>
                    {latest.length === 0 ? (
                        <p className="text-sm text-slate-500">No clicks yet. Share the short link to get started.</p>
                    ) : (
                        <ul className="space-y-3">
                            {latest.map((click) => (
                                <li key={click.id} className="flex flex-col md:flex-row md:justify-between gap-1 text-sm text-slate-600 border-b last:border-0 pb-3">
                                    <span className="font-semibold text-slate-700">
                                        {click.createdAt.toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })}
                                    </span>
                                    <span>{[click.city, countryName(click.country)].filter(Boolean).join(", ")}</span>
                                    <span>{click.referrerHost ?? "Direct / unknown"}</span>
                                    <span>{[click.device, click.browser, click.os].filter(Boolean).join(" · ") || "Unknown device"}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="flex flex-row justify-between items-center">
                    <p className="text-sm text-slate-500">{bots} bot {bots === 1 ? "visit" : "visits"} excluded from these figures.</p>
                    <Button type="link" href="/dashboard" variant="primary" label="Back to Dashboard" />
                </div>
            </div>
        </main>
    );
}
