"use client";
import React, { useCallback, useEffect, useState } from "react";
import useSWR, { mutate } from "swr";
import { useSession } from "next-auth/react";
import { faPlus, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { handleDelete } from "@/app/actions/links";
import Button from "@/components/Button/primary";
import ConfirmDialog from "@/components/ConfirmDialog";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "@prisma/client";
import CopyLink from "./CopyLink";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

// Matches every cached page of the list, e.g. "/api/links?page=2"
const isLinksKey = (key: unknown) => typeof key === "string" && key.startsWith("/api/links");

// Each row from /api/links also carries its click count
type LinkWithClicks = Link & { clickCount: number };

interface PendingDelete {
    ids: string[];
    title: string;
    message: string;
}

export default function LinksList() {
    const session = useSession();

    const [pageIndex, setPageIndex] = useState<number>(1);
    const [selected, setSelected] = useState<string[]>([]);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

    const selectAll = () => {
        if(selected?.length === data?.links?.length) {
            setSelected([]);
        }
        else {
            setSelected(data?.links?.map((link: Link) => link.id));
        }
    }

    const { data, error, isLoading } = useSWR(`/api/links?page=${pageIndex}`, session ? fetcher : null);

    const isAtLimit = data?.total >= 5;

    // Deleting the last link on a page would leave it empty, so step back a page
    useEffect(() => {
        if (data && data.links?.length === 0 && pageIndex > 1) {
            setPageIndex(pageIndex - 1);
        }
    }, [data, pageIndex]);

    const cancelDelete = useCallback(() => setPendingDelete(null), []);

    const runDelete = async (ids: string[]) => {
        setIsDeleting(true);
        setDeleteError(null);
        const deleted: string[] = [];

        try {
            for (const id of ids) {
                const result = await handleDelete(id);
                if (!result.success) {
                    setDeleteError(result.error);
                    break;
                }
                deleted.push(id);
            }
        } catch {
            setDeleteError("An unexpected error occurred");
        } finally {
            // Refresh even after a partial failure so removed links disappear
            setSelected((current) => current.filter((id) => !deleted.includes(id)));
            await mutate(isLinksKey, undefined, { revalidate: true });
            setIsDeleting(false);
            setPendingDelete(null);
        }
    };

    return (
        <div className="flex flex-col">
            {data?.total !== undefined && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-slate-700">
                        <span className="font-semibold">{data.total}/5</span> links created
                        {isAtLimit && <span className="text-orange-600 font-semibold ml-2">• Limit reached</span>}
                    </p>
                </div>
            )}
            {deleteError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">{deleteError}</p>
                </div>
            )}

            <div className="flex flex-row mb-8 justify-end space-x-2">
                {selected?.length > 0 && (
                    <Button type="button" label={`Delete (${selected?.length})`} variant="primary" disabled={isDeleting} onClick={() => setPendingDelete({
                        ids: selected,
                        title: `Delete ${selected.length} ${selected.length === 1 ? "link" : "links"}?`,
                        message: "They will stop working straight away. This can't be undone.",
                    })} />
                )}

                <Button
                    type="link"
                    href={isAtLimit ? "#" : "/dashboard/create"}
                    variant={isAtLimit ? "secondary" : "primary"}
                    disabled={isAtLimit}
                    label={<span className="flex justify-center items-center space-x-2"><span>{isAtLimit ? "Limit Reached (5/5)" : "Create"}</span> {!isAtLimit && <FontAwesomeIcon className="w-4 h-4" fixedWidth icon={faPlus} />}</span>}
                    title={isAtLimit ? "You have reached the maximum of 5 links. Delete a link to create a new one." : "Create a new link"}
                />
            </div>

            <div className="flex bg-white border border-gray-200 drop-shadow py-4 rounded-lg mb-8">
                <table className="table-auto w-full">
                    <thead className="hidden md:table-header-group border-b">
                        <tr className="flex flex-col md:table-row mb-8 md:mb-0">
                            <th className="table-cell text-left px-2 pb-2"><input type="checkbox" checked={(selected?.length === data?.links?.length && selected?.length) ? true : false} onChange={() => selectAll()} /></th>
                            <th className="table-cell text-left px-2 pb-2">Title</th>
                            <th className="table-cell text-left px-2 pb-2">URL</th>
                            <th className="table-cell text-left px-2 pb-2">Alias</th>
                            <th className="table-cell text-left px-2 pb-2">Clicks</th>
                            <th className="table-cell text-left px-2 pb-2">Created</th>
                            <th className="table-cell text-left px-2 pb-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data?.links?.length === 0 && error && (
                            <tr>
                                <td className="table-cell text-left px-2 py-2" colSpan={7}>Uh, Oh! There was an error!</td>
                            </tr>

                        )}
                        {data?.links?.length === 0 && isLoading && (
                            <tr>
                                <td className="table-cell text-left px-2 py-2" colSpan={7}>
                                    <div className="flex justify-center py-2 pt-4">
                                        <FontAwesomeIcon className="w-6 h-6" icon={faSpinner} spinPulse />
                                    </div>
                                </td>
                            </tr>

                        )}
                        {data?.links?.map((link: LinkWithClicks) => (
                            <tr key={link.id} className="odd:bg-green-300/5 flex flex-col md:table-row mb-4 md:mb-0 border-b md:border-b pb-4 md:pb-0">
                                <td className="table-cell text-left px-2 py-2"><input type="checkbox" checked={selected?.includes(link.id)} onChange={() => {
                                    if(selected?.includes(link.id)) {
                                        setSelected(selected.filter((id) => id !== link.id));
                                    }
                                    else {
                                        setSelected([...selected, link.id]);
                                    }
                                }} /></td>
                                <td className="table-cell text-left px-2 py-2 text-sm before:content-['Title:'] before:md:content-none before:font-bold before:mr-2 before:text-slate-600">{link.title}</td>
                                <td className="table-cell text-left px-2 py-2 text-sm break-words before:content-['URL:'] before:md:content-none before:font-bold before:mr-2 before:text-slate-600">{link.url}</td>
                                <td className="table-cell text-left px-2 py-2 text-sm break-words before:content-['Alias:'] before:md:content-none before:font-bold before:mr-2 before:text-slate-600">
                                    <CopyLink alias={link.alias} />
                                </td>
                                <td className="table-cell text-left px-2 py-2 text-sm before:content-['Clicks:'] before:md:content-none before:font-bold before:mr-2 before:text-slate-600">{link.clickCount}</td>
                                <td className="table-cell text-left px-2 py-2 text-sm before:content-['Created:'] before:md:content-none before:font-bold before:mr-2 before:text-slate-600">{new Date(link.createdAt).toLocaleDateString()}</td>
                                <td className="table-cell text-left px-2 py-2">
                                    <div className="flex flex-col md:flex-row gap-2 md:gap-0 justify-end md:justify-start md:space-x-2 before:content-['Actions:'] before:md:content-none before:font-bold before:text-slate-600 before:mb-2">
                                        <Button type="link" href={`/dashboard/edit/${link.id}`} size="small" variant="primary" label="Edit" />
                                        <Button type="link" href={`/dashboard/stats/${link.id}`} size="small" variant="secondary" label="Stats" />
                                        <Button type="button" onClick={() => setPendingDelete({
                                            ids: [link.id],
                                            title: "Delete this link?",
                                            message: `"${link.title}" will stop working straight away. This can't be undone.`,
                                        })} variant="secondary" size="small" label="Delete" disabled={isDeleting} />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex flex-row space-x-2">
                {data?.pages > 1 && (
                    <>
                        <Button type="button" disabled={pageIndex <= 1} onClick={() => setPageIndex(pageIndex - 1)} variant="primary" label="Previous" />

                            <div className="flex flex-row space-x-2">
                                {[...Array(data.pages).keys()].map((page) => (
                                    <Button key={page} type="button" onClick={() => setPageIndex(page)} variant="secondary" label={page + 1} />
                                ))}
                            </div>

                        <Button type="button" onClick={() => setPageIndex(pageIndex + 1)} variant="primary" label="Next" disabled={pageIndex >= data?.pages} />
                    </>
                )}
            </div>

            <ConfirmDialog
                open={pendingDelete !== null}
                title={pendingDelete?.title ?? ""}
                message={pendingDelete?.message ?? ""}
                busy={isDeleting}
                onConfirm={() => {
                    if (pendingDelete) void runDelete(pendingDelete.ids);
                }}
                onCancel={cancelDelete}
            />
        </div>
    )
}
