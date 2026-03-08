/**
 * Save status indicator component.
 * Shows "Saving...", "Saved", or "Error" based on current save state.
 */

"use client";

import React from "react";
import type { SaveStatus } from "@/types";

interface SaveIndicatorProps {
    status: SaveStatus;
}

export default function SaveIndicator({ status }: SaveIndicatorProps) {
    if (status === "idle") return null;

    const config: Record<
        Exclude<SaveStatus, "idle">,
        { text: string; color: string; icon: React.ReactNode }
    > = {
        saving: {
            text: "Saving...",
            color: "text-amber-400",
            icon: (
                <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            ),
        },
        saved: {
            text: "Saved",
            color: "text-emerald-400",
            icon: (
                <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
            ),
        },
        error: {
            text: "Error saving",
            color: "text-red-400",
            icon: (
                <svg className="w-3.5 h-3.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
        },
    };

    const { text, color, icon } = config[status];

    return (
        <div className={`flex items-center gap-1.5 ${color} text-xs font-medium animate-in fade-in`}>
            {icon}
            <span>{text}</span>
        </div>
    );
}
