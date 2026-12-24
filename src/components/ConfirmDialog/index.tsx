"use client";

import React, { useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({ open, title, message, confirmLabel = "Delete", busy = false, onConfirm, onCancel }: ConfirmDialogProps) {
    const cancelRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;

        cancelRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !busy) onCancel();
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, busy, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-darkgreen-900/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) onCancel();
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-message"
                className="w-full max-w-md bg-white border border-gray-200 rounded-lg drop-shadow-lg p-6"
            >
                <h2 id="confirm-dialog-title" className="text-lg font-semibold text-darkgreen-900 mb-2">{title}</h2>
                <p id="confirm-dialog-message" className="text-sm text-slate-600 mb-6">{message}</p>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="bg-white text-sm md:text-base border border-lime-700 text-gray-600 rounded-3xl py-1 md:py-2 px-4 md:px-7 font-sans hover:bg-lime-500 hover:text-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lime-700 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className="flex justify-center items-center gap-2 text-white text-sm md:text-base bg-burntorange-500 rounded-3xl py-1 md:py-2 px-4 md:px-7 font-sans hover:bg-burntorange-600 active:shadow-inner disabled:bg-[#F3B2A9] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burntorange-500 transition-all"
                    >
                        {busy && <FontAwesomeIcon className="w-4 h-4" fixedWidth icon={faSpinner} spinPulse />}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
